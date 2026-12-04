# Project 2: Enterprise AWS EKS DevOps Platform

## 1. Project Overview

This project builds a three-tier web application and progressively evolves it into an enterprise-style DevOps platform using AWS, Terraform, Docker, Kubernetes (EKS), Jenkins, Helm, and monitoring tools.

The objective is to implement an end-to-end application deployment platform using Infrastructure as Code, containerization, CI/CD automation, Kubernetes orchestration, security, and monitoring.

### Application Components

- **Frontend:** HTML, CSS, JavaScript
- **Web server / reverse proxy:** NGINX
- **Backend:** Python FastAPI
- **Database:** PostgreSQL

## 2. Architecture

### Current Development Architecture

The frontend and backend run in separate Docker containers. PostgreSQL currently runs directly on the EC2 Ubuntu host.

```text
                  Browser
                     |
                     v
              EC2 Public IP:80
                     |
                     v
             Frontend Container
                  NGINX
                     |
              Docker Network
                     |
                     v
             Backend Container
                  FastAPI
                     |
             host.docker.internal
                     |
                     v
              PostgreSQL
                EC2 Host
```

### Application Request Flow

1. The user accesses the application through the EC2 public IP.
2. The frontend NGINX container serves HTML, CSS, and JavaScript.
3. JavaScript sends API requests to `/api/products`.
4. NGINX forwards API requests to the backend using the Docker Compose service name `backend`.
5. FastAPI processes the request and connects to PostgreSQL.
6. PostgreSQL retrieves product records.
7. FastAPI returns JSON to the frontend.
8. The frontend displays the product information.

### Future AWS EKS Architecture

The planned architecture will use:

- Amazon VPC with public and private subnets.
- Amazon EKS for Kubernetes orchestration.
- Frontend and backend deployed as Kubernetes workloads.
- Amazon ECR for container image storage.
- AWS Load Balancer Controller for external application access.
- Amazon RDS for PostgreSQL.
- Jenkins for CI/CD automation.
- Helm for Kubernetes application packaging.
- Prometheus and Grafana for monitoring.

The EKS architecture is planned and has not yet been deployed.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| AWS EC2 | Development environment |
| Ubuntu Linux | Operating system |
| Python / FastAPI | Backend application |
| HTML, CSS, JavaScript | Frontend |
| PostgreSQL | Relational database |
| NGINX | Web server and reverse proxy |
| Docker | Application containerization |
| Docker Compose | Multi-container development deployment |
| Git | Version control |
| Terraform | AWS infrastructure provisioning |
| Amazon EKS | Kubernetes orchestration |
| Amazon ECR | Container image registry |
| Jenkins | CI/CD automation |
| Helm | Kubernetes package management |
| Prometheus / Grafana | Monitoring |

## 4. Project Directory Structure

Current project structure:

```text
project2/
│
├── README.md
├── .gitignore
├── compose.yaml
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env
│   └── .env.docker
│
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── index.html
│   ├── app.js
│   └── style.css
│
└── db/
```

The `db/` directory is reserved for future database scripts and related utilities.

Environment files and Python virtual environments are excluded from Git.

## 5. Phase 0 — Application Foundation

### Implemented Features

- [x] AWS EC2 development environment provisioned.
- [x] VS Code Remote-SSH configured.
- [x] Git repository initialized.
- [x] Python virtual environment created.
- [x] FastAPI backend implemented.
- [x] Health endpoint implemented: `/health`.
- [x] PostgreSQL installed and configured.
- [x] `products` table created and populated.
- [x] FastAPI connected to PostgreSQL.
- [x] Product API implemented: `/api/products`.
- [x] Frontend dashboard developed.
- [x] NGINX configured to serve frontend files.
- [x] NGINX reverse proxy configured.
- [x] Application tested successfully in the browser.
- [x] FastAPI configured as a systemd service.

### API Endpoints

| Endpoint | Purpose |
|---|---|
| `/health` | Backend health check |
| `/api/products` | Retrieve product records |

### Sample Database Records

| ID | Product | Price |
|---|---|---:|
| 1 | Laptop | 75000 |
| 2 | Keyboard | 2500 |
| 3 | Monitor | 15000 |

## 6. Phase 1 — Docker Containerization

### Docker Environment

- [x] Docker Engine installed and verified.
- [x] Docker Compose plugin installed and verified.
- [x] Backend Dockerfile created.
- [x] Backend `.dockerignore` created.
- [x] Backend Docker image built.
- [x] Frontend Dockerfile created.
- [x] Frontend NGINX configuration created.
- [x] Frontend Docker image built.
- [x] Docker Compose configured for frontend and backend.
- [x] Frontend-to-backend communication validated.
- [x] Backend-to-PostgreSQL connectivity validated.
- [x] Container restart tested.
- [x] Git changes committed.

### Backend Container

- Dockerfile: `backend/Dockerfile`
- Base image: `python:3.12-slim`
- Image: `project2-backend:1.0`
- Container: `project2-backend`
- Application port: `8000`

The backend image contains the Python runtime, application dependencies, and FastAPI application code.

Database configuration is supplied at runtime through `backend/.env.docker`. Environment files are not copied into the image.

### Frontend Container

- Dockerfile: `frontend/Dockerfile`
- Base image: `nginx:alpine`
- Image: `project2-frontend:1.0`
- Container: `project2-frontend`
- NGINX port: `80`

NGINX serves static frontend files and forwards `/api/` requests to the backend service.

The reverse proxy uses Docker Compose service discovery:

```nginx
proxy_pass http://backend:8000;
```

### Docker Compose Configuration

File: `compose.yaml`

Services:

- `frontend`: NGINX frontend container.
- `backend`: FastAPI backend container.

Docker Compose automatically creates a shared bridge network.

Frontend-to-backend communication uses the service name `backend` and container port `8000`.

Only the frontend is published on the EC2 host:

```yaml
ports:
  - "80:80"
```

The backend port is not published to the host.

### Database Connectivity

PostgreSQL currently runs directly on the EC2 Ubuntu host. It is not yet containerized or migrated to Amazon RDS.

The backend connects to PostgreSQL using:

```text
host.docker.internal:5432
```

Docker host-gateway mapping is configured using:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

PostgreSQL configuration:

- Database: `project2db`
- Application role: `project2app`
- Port: `5432`
- Authentication: SCRAM-SHA-256
- Host access: restricted using PostgreSQL client authentication rules.

PostgreSQL currently uses `listen_addresses = '*'` to support Docker host-gateway connectivity. Host firewall and AWS security group restrictions must prevent untrusted access to port 5432.

### Environment Configuration

Backend environment file:

`backend/.env.docker`

Example variable names:

```dotenv
DB_HOST=host.docker.internal
DB_PORT=5432
DB_NAME=project2db
DB_USER=project2app
DB_PASSWORD=<your-secret>
```

Never commit actual passwords, access keys, or tokens to Git.

## 7. Deployment Instructions

### Prerequisites

- Ubuntu Linux
- Docker Engine
- Docker Compose plugin
- PostgreSQL running on the EC2 host
- Correctly configured backend environment file

### Start Application

From the project root:

```bash
cd ~/project2

sudo docker compose up -d --build
```

### Check Container Status

```bash
sudo docker compose ps
```

### View Logs

```bash
sudo docker compose logs --tail 50 backend

sudo docker compose logs --tail 50 frontend
```

### Test Frontend

```bash
curl -I http://127.0.0.1/
```

### Test Backend Through NGINX

```bash
curl -i http://127.0.0.1/api/products
```

### Test Backend Health Through NGINX

```bash
curl -i http://127.0.0.1/health
```

### Restart Containers

```bash
sudo docker compose restart
```

### Stop Application

```bash
sudo docker compose down
```

## 8. Validation and Testing

| Test | Expected result | Status |
|---|---|---|
| Frontend container startup | Running | Passed |
| Backend container startup | Running | Passed |
| NGINX startup | Successful | Passed |
| Frontend HTTP request | HTTP 200 | Passed |
| API request through NGINX | HTTP 200 | Passed |
| PostgreSQL connectivity | Successful query | Passed |
| Product retrieval | Three records | Passed |
| Container restart | Services start successfully | Passed |

## 9. Troubleshooting

### Backend Returns HTTP 503

Possible causes:

- PostgreSQL service is stopped.
- PostgreSQL is not listening on the Docker host gateway.
- Docker container cannot resolve `host.docker.internal`.
- PostgreSQL client authentication rules do not permit the Compose subnet.
- Database environment variables are incorrect.

Useful commands:

```bash
sudo pg_lsclusters

sudo systemctl status postgresql

sudo ss -ltnp | grep ':5432'

sudo docker compose logs --tail 50 backend

sudo docker network inspect project2_default
```

### Frontend Returns HTTP 502

Check:

```bash
sudo docker compose ps

sudo docker compose logs --tail 50 frontend

sudo docker compose logs --tail 50 backend
```

Verify that the NGINX reverse proxy points to:

```nginx
proxy_pass http://backend:8000;
```

### Container Status

```bash
sudo docker compose ps
```

### Container Resource Utilization

```bash
sudo docker stats --no-stream
```

## 10. Security Considerations

- [x] Environment files excluded from Git.
- [x] Backend credentials supplied at runtime.
- [x] Database credentials excluded from Docker image.
- [x] Backend port not publicly published through Compose.
- [ ] Verify AWS security group does not expose PostgreSQL port 5432.
- [ ] Verify host firewall restrictions for PostgreSQL.
- [ ] Review and remove obsolete host-based services when no longer required.
- [ ] Implement HTTPS for public application access.
- [ ] Implement AWS IAM least-privilege policies.
- [ ] Implement Kubernetes RBAC and secrets management.

## 11. Daily Development Operations

### Start of Day

1. Start the EC2 development instance.
2. Note the current public IP address.
3. Connect using VS Code Remote-SSH.
4. Check PostgreSQL:

```bash
sudo systemctl status postgresql --no-pager
```

5. Start the application:

```bash
cd ~/project2

sudo docker compose up -d
```

6. Verify:

```bash
sudo docker compose ps

curl -i http://127.0.0.1/

curl -i http://127.0.0.1/api/products
```

### End of Day

1. Save project files.
2. Review Git status.
3. Commit completed work.
4. Stop the EC2 development instance through the AWS console.
5. Remember that EBS storage charges may continue while the EC2 instance is stopped.

## 12. Git Version Control

The project uses Git for version control.

Recent implementation commits:

```text
e6e59a2 Containerize frontend with NGINX and Compose
82cdf0c Add Docker Compose deployment for backend
4eb146f Implement Dockerized FastAPI backend
0d4e3d3 Document daily development operations
12d6e34 Update backend database dependencies
```

Useful commands:

```bash
git status

git log --oneline -10

git add .

git commit -m "Describe implementation change"
```

## 13. Planned Project Phases

| Phase | Scope | Status |
|---|---|---|
| Phase 0 | Application foundation | Completed |
| Phase 1 | Docker containerization | Implementation validated; documentation and final checks pending |
| Phase 2 | Terraform and AWS networking | Planned |
| Phase 3 | Amazon EKS and Kubernetes | Planned |
| Phase 4 | Jenkins CI/CD | Planned |
| Phase 5 | Helm deployments | Planned |
| Phase 6 | Security and secrets management | Planned |
| Phase 7 | Monitoring and logging | Planned |
| Phase 8 | Evolution toward microservices | Planned |
| Phase 9 | Operations, recovery, documentation and demonstration | Planned |

## 14. Future Enhancements

- Provision AWS infrastructure using reusable Terraform modules.
- Implement Dev, QA, and Prod environments.
- Configure Terraform remote state and locking.
- Deploy frontend and backend to Amazon EKS.
- Use Amazon ECR for image storage.
- Migrate PostgreSQL to Amazon RDS.
- Implement Jenkins CI/CD pipelines.
- Package Kubernetes applications using Helm.
- Implement Kubernetes autoscaling.
- Configure Prometheus and Grafana.
- Implement centralized logging.
- Implement disaster recovery and backup strategies.

## 15. Current Project Status

The three-tier application foundation is implemented.

The frontend and backend run in separate Docker containers orchestrated using Docker Compose. NGINX serves the frontend and reverse-proxies API requests to FastAPI. FastAPI retrieves product records from PostgreSQL running on the EC2 host.

Frontend access, API requests, database connectivity, and container restart behaviour have been validated.

The next major implementation stage is Terraform-based AWS networking, followed by Amazon EKS deployment..
