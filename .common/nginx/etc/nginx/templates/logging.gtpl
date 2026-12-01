{{ if .verbose }}
access_log /proc/1/fd/1;
error_log /proc/1/fd/1 debug;
{{ else }}
access_log off;
error_log /proc/1/fd/1 error;
{{ end }}
