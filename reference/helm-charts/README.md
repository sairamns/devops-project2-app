# Helm Chart Source References

This directory contains upstream Helm chart source snapshots
matching the versions used in Project 2.

| Component | Chart Version | App Version | Repository |
|---|---|---|---|
| Grafana | 15.0.0 | 13.4.0 | grafana-community |
| Prometheus | 31.2.0 | v3.17.0 | prometheus-community |
| AWS Load Balancer Controller | 3.8.0 | v3.8.0 | eks |

## Purpose

These chart sources are preserved for learning and reference.
They are separate from the application's custom Helm chart.

## Directory Structure

- grafana/ - Grafana upstream chart
- prometheus/ - Prometheus upstream chart
- aws-load-balancer-controller/ - AWS Load Balancer Controller chart

## Useful Commands

Inspect chart metadata:

    helm show chart ./grafana

Inspect default values:

    helm show values ./grafana

Render templates locally:

    helm template reference-grafana ./grafana

Validate chart:

    helm lint ./grafana

Repeat these commands for the other charts as needed.

## Important

These are reference copies, not deployment instructions.
Do not upgrade production or development releases simply
by applying the default chart values.

Project-specific configuration is maintained separately
in the monitoring directory.
