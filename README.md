# Project 2: Enterprise AWS EKS DevOps Platform

## Project Overview

This project builds a three-tier web application and progressively evolves it into an enterprise-style DevOps platform using AWS, Terraform, Docker, Kubernetes (EKS), Jenkins, Helm, and monitoring tools.

The application currently consists of:

- **Frontend:** HTML, CSS, JavaScript
- **Web server / reverse proxy:** NGINX
- **Backend:** Python FastAPI
- **Database:** PostgreSQL

## Architecture — Phase 0

Browser → NGINX → FastAPI → PostgreSQL

- NGINX serves the frontend files and forwards `/api/` requests to FastAPI.
- FastAPI exposes API endpoints and retrieves product records from PostgreSQL.
- PostgreSQL stores product data persistently.

## Implemented Features

- [x] AWS EC2 development environment provisioned.
- [x] VS Code Remote-SSH configured.
- [x] Git repository initialized.
- [x] Python virtual environment created.
- [x] FastAPI backend implemented.
- [x] Health endpoint implemented: `/health`.
- [x] PostgreSQL installed and configured.
- [x] `products` table created and populated with sample data.
- [x] FastAPI connected to PostgreSQL using environment variables.
- [x] Product API implemented: `/api/products`.
- [x] Frontend dashboard created using HTML, CSS, and JavaScript.
- [x] Product cards populated dynamically through the API.
- [x] NGINX installed and configured to serve frontend files.
- [x] NGINX reverse proxy configured for `/api/` requests.
- [x] End-to-end application tested successfully in the browser.
- [x] FastAPI configured as a systemd service.
- [x] Backend enabled to start automatically at boot.
- [x] Backend tested directly and through the NGINX reverse proxy.

## Security Notes

- Database credentials are stored in `backend/.env`.
- Environment files and Python virtual environments are excluded from Git.
- PostgreSQL is accessed locally; its port should not be exposed publicly.
- FastAPI listens on `127.0.0.1:8000` behind NGINX.
- The development frontend currently uses HTTP. HTTPS will be addressed in a later deployment stage.
## Phase 1 — Docker Containerization

### Docker Implementation

- [x] Docker Engine installed and verified.
- [x] Docker Compose plugin installed and verified.
- [x] Backend Dockerfile created.
- [x] `.dockerignore` created.
- [x] Backend image built as `project2-backend:1.0`.
- [x] Backend container started successfully.
- [x] `/health` returned HTTP 200.
- [x] `/api/products` returned all three PostgreSQL records.
- [x] Container resource usage inspected.
- [x] Container published on `127.0.0.1:8080` for local testing.

### Docker Configuration

- Dockerfile: `backend/Dockerfile`
- Build exclusions: `backend/.dockerignore`
- Base image: `python:3.12-slim`
- Container name: `project2-backend`
- Image tag: `project2-backend:1.0`
- Container port: `8000`
- Host port: `8080`, bound to EC2 loopback only.

The Docker image contains the Python runtime, application dependencies, and FastAPI application code. Database configuration is supplied at runtime through `backend/.env.docker` and is not copied into the image.

### Container-to-Database Connectivity

- PostgreSQL runs on the EC2 host.
- Docker bridge gateway: `172.17.0.1`.
- PostgreSQL listens on `127.0.0.1` and `172.17.0.1`.
- The container reaches the host using `host.docker.internal`.
- The Docker bridge authentication rule restricts database access to `project2db` and `project2app`, using SCRAM-SHA-256.
- PostgreSQL port `5432` must remain closed to public inbound traffic.

### Build and Validation Commands

Build the image:

```bash
sudo docker build -t project2-backend:1.0 ./backend

## Remaining Phase 0 Tasks

- [x ] Refresh and verify `backend/requirements.txt`.
- [ x] Review `.gitignore` and confirm no secrets are tracked.
- [ x] Review the project and commit the Phase 0 implementation.
- [x ] Document startup, validation, and AWS end-of-day cleanup procedures.

## Planned Project Phases

1. Phase 0 — Foundation and local application baseline
2. Phase 1 — Docker containerization
3. Phase 2 — Terraform and AWS networking
4. Phase 3 — Amazon EKS and Kubernetes
5. Phase 4 — Jenkins CI/CD
6. Phase 5 — Helm deployments
7. Phase 6 — Security and secrets management
8. Phase 7 — Monitoring and logging
9. Phase 8 — Evolution toward microservices
10. Phase 9 — Operations, recovery, documentation, and demonstration

## Current Status

**Phase 0:** Frontend, NGINX, FastAPI, and PostgreSQL integration implemented and tested. FastAPI is managed by systemd.

**Phase 1:** The FastAPI backend image has been built and tested in a Docker container. Both `/health` and `/api/products` returned HTTP 200, including all three PostgreSQL records. Docker-to-host database connectivity has been verified. Docker Compose orchestration remains to be implemented.
## Daily Development Operations

### Start of Day

1. Start the EC2 development instance in the AWS console.
2. Confirm the instance is running and note its current public IP address.
3. Connect using VS Code Remote-SSH.
4. Check the application services:

   ```bash
   sudo systemctl status postgresql --no-pager
   sudo systemctl status nginx --no-pager
   sudo systemctl status project2-backend --no-pager
   ```

5. Test the application:

   ```bash
   curl -i http://127.0.0.1:8000/health
   curl -i http://127.0.0.1/api/products
   ```

### End of Day

1. Save all project files.
2. Review Git changes and commit completed work when appropriate.
3. Confirm no required tasks or processes are still running.
4. Stop the EC2 instance through the AWS console.
5. Remember that stopping EC2 does not delete its EBS volume; storage charges may continue.

### Troubleshooting

- Check backend status: `sudo systemctl status project2-backend`
- Inspect backend logs: `sudo journalctl -u project2-backend -n 50 --no-pager`
- Check NGINX configuration: `sudo nginx -t`
- Check listening ports: `sudo ss -ltnp`
- Check recent NGINX errors: `sudo tail -n 50 /var/log/nginx/error.log`
cat <<'EOF' >> README.md

## Docker Compose Deployment

The backend is deployed using Docker Compose.

### Architecture

- FastAPI backend runs inside the `project2-backend` container.
- PostgreSQL runs directly on the EC2 Ubuntu host.
- Docker Compose creates an isolated bridge network.
- The backend connects to PostgreSQL using `host.docker.internal`.
- The backend is published on `127.0.0.1:8080`, so it is not directly exposed publicly.

### Start the application

```bash
sudo docker compose up -d --build
