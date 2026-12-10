
pipeline {
    agent any

    options {
        disableConcurrentBuilds()
    }

    environment {
        AWS_REGION     = 'us-east-1'
        AWS_ACCOUNT_ID = '736467843327'
        ECR_REGISTRY   = '736467843327.dkr.ecr.us-east-1.amazonaws.com'

        ECR_BACKEND    = 'dev-devops-backend'
        ECR_FRONTEND   = 'dev-devops-frontend'

        K8S_NAMESPACE  = 'dev'
        HELM_RELEASE   = 'devops-app'
        HELM_BIN       = '/snap/bin/helm'

        CHART_PATH     = './helm/devops-app'
        DEV_VALUES     = './helm/devops-app/values-dev.yaml'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm

                script {
                    env.IMAGE_TAG =
                        "${env.BUILD_NUMBER}-${env.GIT_COMMIT.take(7)}"
                }

                echo "Building images with tag: ${IMAGE_TAG}"
            }
        }

        stage('Validate Helm Chart') {
            steps {
                sh '''
                    ${HELM_BIN} lint ${CHART_PATH} \
                      --values ${DEV_VALUES}

                    ${HELM_BIN} template ${HELM_RELEASE} ${CHART_PATH} \
                      --namespace ${K8S_NAMESPACE} \
                      --values ${DEV_VALUES} > /tmp/devops-app-rendered.yaml

                    echo "Helm chart validation completed"
                '''
            }
        }

        stage('Build Backend') {
            steps {
                sh '''
                    docker build \
                      -t ${ECR_BACKEND}:${IMAGE_TAG} \
                      ./backend
                '''
            }
        }

        stage('Scan Backend') {
            steps {
                sh '''
                    echo "Reporting HIGH and CRITICAL vulnerabilities"

                    trivy image \
                      --severity HIGH,CRITICAL \
                      --exit-code 0 \
                      ${ECR_BACKEND}:${IMAGE_TAG}

                    echo "Blocking images containing CRITICAL vulnerabilities"

                    trivy image \
                      --severity CRITICAL \
                      --exit-code 1 \
                      ${ECR_BACKEND}:${IMAGE_TAG}
                '''
            }
        }

        stage('Build Frontend') {
            steps {
                sh '''
                    docker build \
                      -t ${ECR_FRONTEND}:${IMAGE_TAG} \
                      ./frontend
                '''
            }
        }

        stage('Scan Frontend') {
            steps {
                sh '''
                    trivy image \
                      --severity HIGH,CRITICAL \
                      --exit-code 0 \
                      ${ECR_FRONTEND}:${IMAGE_TAG}

                    trivy image \
                      --severity CRITICAL \
                      --exit-code 1 \
                      ${ECR_FRONTEND}:${IMAGE_TAG}
                '''
            }
        }

        stage('Push to ECR') {
            steps {
                sh '''
                    aws ecr get-login-password \
                      --region ${AWS_REGION} |
                    docker login \
                      --username AWS \
                      --password-stdin ${ECR_REGISTRY}

                    docker tag ${ECR_BACKEND}:${IMAGE_TAG} \
                      ${ECR_REGISTRY}/${ECR_BACKEND}:${IMAGE_TAG}

                    docker tag ${ECR_FRONTEND}:${IMAGE_TAG} \
                      ${ECR_REGISTRY}/${ECR_FRONTEND}:${IMAGE_TAG}

                    docker push \
                      ${ECR_REGISTRY}/${ECR_BACKEND}:${IMAGE_TAG}

                    docker push \
                      ${ECR_REGISTRY}/${ECR_FRONTEND}:${IMAGE_TAG}
                '''
            }
        }

        stage('Deploy to EKS') {
            steps {
                sh '''
                    echo "Deploying application using Helm"

                    ${HELM_BIN} upgrade --install ${HELM_RELEASE} ${CHART_PATH} \
                      --namespace ${K8S_NAMESPACE} \
                      --values ${DEV_VALUES} \
                      --set-string backend.image.tag=${IMAGE_TAG} \
                      --set-string frontend.image.tag=${IMAGE_TAG} \
                      --atomic \
                      --wait \
                      --timeout 5m

                    echo "Checking backend rollout"

                    kubectl rollout status deployment/backend \
                      -n ${K8S_NAMESPACE} \
                      --timeout=180s

                    echo "Checking frontend rollout"

                    kubectl rollout status deployment/frontend \
                      -n ${K8S_NAMESPACE} \
                      --timeout=180s

                    echo "Checking Helm release"

                    ${HELM_BIN} status ${HELM_RELEASE} \
                      --namespace ${K8S_NAMESPACE}

                    echo "Checking application pods"

                    kubectl get pods -n ${K8S_NAMESPACE}
                '''
            }
        }
    }

    post {
        success {
            echo "CI/CD pipeline completed successfully. Image tag: ${IMAGE_TAG}"
        }

        failure {
            echo "CI/CD pipeline failed. Check the failed stage in Jenkins."
        }

        always {
            echo "Pipeline execution finished."
        }
    }
}

