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

## Remaining Phase 0 Tasks

- [ ] Refresh and verify `backend/requirements.txt`.
- [ ] Review `.gitignore` and confirm no secrets are tracked.
- [ ] Review the project and commit the Phase 0 implementation.
- [ ] Document startup, validation, and AWS end-of-day cleanup procedures.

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

**Phase 0:** Frontend, NGINX, FastAPI, and PostgreSQL integration implemented and tested. FastAPI is managed by systemd, dependencies are documented, Git security checks have passed, and daily development operations are documented.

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

