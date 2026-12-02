server {
    {{ if .ssl }}
    listen {{ .port }} default_server ssl;
    {{ else }}
    listen {{ .port }} default_server;
    {{ end }}
    server_name _;

    root /var/www/medplum;
    index index.html;

    {{ if .ssl }}
    include /etc/nginx/includes/ssl_params.conf;
    ssl_certificate {{ .certfile }};
    ssl_certificate_key {{ .keyfile }};
    error_page 497 =301 https://$http_host$request_uri;
    {{ end }}

    include /etc/nginx/includes/medplum-direct-rewrite.conf;

    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy no-referrer always;

    location = /health {
        access_log off;
        return 200 'ok\n';
        add_header Content-Type text/plain;
    }

    # The main bundle contains runtime URLs. Revalidate it so configuration
    # changes are not hidden by a long-lived browser cache.
    location ~ ^/assets/index-.*\.js$ {
        add_header Cache-Control "no-cache";
        try_files $uri =404;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, no-transform";
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}

server {
    {{ if .ssl }}
    listen 8103 default_server ssl;
    {{ else }}
    listen 8103 default_server;
    {{ end }}
    server_name _;

    {{ if .ssl }}
    include /etc/nginx/includes/ssl_params.conf;
    ssl_certificate {{ .certfile }};
    ssl_certificate_key {{ .keyfile }};
    error_page 497 =301 https://$http_host$request_uri;
    {{ end }}

    include /etc/nginx/includes/proxy_params.conf;

    location / {
        proxy_pass http://backend;
        proxy_request_buffering off;
        proxy_set_header Host $http_host;
        proxy_set_header X-Forwarded-Host $http_host;
    }
}

{{ if .ingress_port }}
server {
    listen {{ .ingress_port }} default_server;
    server_name _;
    absolute_redirect off;

    allow 127.0.0.1;
    allow 172.30.32.2;
    deny all;

    root /var/www/medplum;
    index index.html;
    include /etc/nginx/includes/medplum-ingress-rewrite.conf;

    location = /health {
        access_log off;
        return 200 'ok\n';
        add_header Content-Type text/plain;
    }

    location /server/ {
        rewrite ^/server(/.*)$ $1 break;
        include /etc/nginx/includes/proxy_params.conf;
        proxy_pass http://backend;
        proxy_request_buffering off;
        proxy_set_header Host $http_x_forwarded_host;
        proxy_set_header X-Forwarded-Host $http_x_forwarded_host;
        proxy_set_header X-Forwarded-Proto $http_x_forwarded_proto;
        proxy_set_header X-Forwarded-Prefix $http_x_ingress_path/server;
    }

    location = / {
        add_header Cache-Control "no-store";
        return 302 $http_x_ingress_path/web/;
    }

    location = /web {
        try_files /index.html =404;
    }

    location ~ ^/web/assets/index-.*\.js$ {
        rewrite ^/web(/.*)$ $1 break;
        add_header Cache-Control "no-cache";
        try_files $uri =404;
    }

    location /web/ {
        rewrite ^/web(/.*)$ $1 break;
        try_files $uri /index.html;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
{{ end }}
