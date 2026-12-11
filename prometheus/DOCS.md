# Prometheus 🔥

[![Source: Prometheus](https://img.shields.io/badge/Source-Prometheus-blue?logo=git)](https://prometheus.io)

> [!NOTE]
>
> This app is still under development and many of its configuration are not available

## Setup

1. Start and stop the app to generate the `app_configs` folder
2. Then create a `prometheus.yml` file inside your *app_configs* prometheus folder
3. Write inside your config

## Config

You can find more information on the [prometheus docs](https://prometheus.io/docs/prometheus/latest/configuration/configuration)

## Upgrading to Prometheus 3.17.0

Upgrade promptly to receive the Go, dependency, and UI security fixes. Review your Prometheus configuration before installing this version:

- Kubernetes service discovery again populates `__meta_kubernetes_service_loadbalancer_ip` only from `spec.loadBalancerIP`. Use the new `__meta_kubernetes_service_loadbalancer_ips` label for the addresses from `status.loadBalancer.ingress`. The old label is deprecated and will be removed in Prometheus 4.0.
- Replace the deprecated `otlp-deltatocumulative` feature flag with `otlp-native-delta-ingestion`.
- Remove empty data label selectors from the experimental PromQL `info` function. Use `info(v)` instead of `info(v, {})`.
- Static `replacement` values for `target_label: __type__` must now contain a known OpenMetrics metric type.
- Alerting rules and groups can no longer set the reserved `__type__` and `__unit__` schema labels. Prometheus removes them from `Alert.Labels`, `ALERTS`, and `ALERTS_FOR_STATE`.
- If you enable `metadata-relabeling`, review existing `metric_relabel_configs` that use `__type__`, `__unit__`, or `__help__` as temporary labels. Those labels now expose and modify metric metadata.

See the [Prometheus 3.17.0 release notes](https://github.com/prometheus/prometheus/releases/tag/v3.17.0) for the complete list of changes.

<!-- APP_AUTHOR_START -->
<hr>
<table>
  <tr>
    <td width="120" align="center" valign="bottom">
      <a href="https://github.com/fabio-garavini">
        <img src="https://www.gravatar.com/avatar/0237c9a30faa34297c155c9f794fe47e?s=112" alt="Fabio Garavini" width="112" height="112" style="border-radius: 50%;">
      </a>
    </td>
    <td valign="middle">
      <h3>App made by Fabio Garavini</h3>
      <p><sub>Help me create free and open-source Home Assistant apps for everyone!</sub></p>
      <a href="https://github.com/sponsors/fabio-garavini">
        <img src="https://img.shields.io/badge/support%20my%20work-GitHub%20Sponsors-fe8e86?style=for-the-badge&logo=github" alt="support my work">
      </a>
    </td>
  </tr>
</table>
<!-- APP_AUTHOR_END -->
