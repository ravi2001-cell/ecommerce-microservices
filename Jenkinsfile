
pipeline {

    agent any

    tools {
        nodejs 'my-node'
    }

    environment {
        DOCKERHUB_USER = 'rkdocker1800'
        IMAGE_REPO = 'pmp'
    }

    stages {

        stage('Git Checkout') {
            steps {
               git branch: 'main', url: 'https://github.com/ravi2001-cell/ecommerce-microservices.git'
            }
        }

        stage('Check Repository') {
            steps {
                sh '''
                    pwd
                    ls -la
                    ls -la ecommerce-microservices
                '''
            }
        }

        stage('Install Dependencies') {
            steps {

                dir('ecommerce-microservices/frontend') {
                    sh 'npm install'
                }

                dir('ecommerce-microservices/product-service') {
                    sh 'pip3 install -r requirements.txt'
                }

                dir('ecommerce-microservices/order-service') {
                    sh 'pip3 install -r requirements.txt'
                }

                dir('ecommerce-microservices/payment-service') {
                    sh 'pip3 install -r requirements.txt'
                }
            }
        }

        stage('Build Docker Images') {
            steps {

                dir('ecommerce-microservices') {

                    sh '''
                        docker build -t $DOCKERHUB_USER/$IMAGE_REPO:frontend-v1 ./frontend

                        docker build -t $DOCKERHUB_USER/$IMAGE_REPO:product-v1 ./product-service

                        docker build -t $DOCKERHUB_USER/$IMAGE_REPO:order-v1 ./order-service

                        docker build -t $DOCKERHUB_USER/$IMAGE_REPO:payment-v1 ./payment-service
                    '''
                }
            }
        }

        stage('Trivy Image Scan') {
            steps {
                sh '''
                    trivy image rkdocker1800/pmp:frontend-v1

                    trivy image rkdocker1800/pmp:product-v1

                    trivy image rkdocker1800/pmp:order-v1

                    trivy image rkdocker1800/pmp:payment-v1
                '''
            }
        }

        stage('Push Images to Docker Hub') {
            steps {

                withDockerRegistry(credentialsId: 'dcp', url: 'https://index.docker.io/v1/') {

                    sh '''
                        docker push rkdocker1800/pmp:frontend-v1

                        docker push rkdocker1800/pmp:product-v1

                        docker push rkdocker1800/pmp:order-v1

                        docker push rkdocker1800/pmp:payment-v1
                    '''
                }
            }
        }
        
        stage('Deploy using Docker Compose') {
                    steps {
                        dir('ecommerce-microservices') {
                            sh '''
                                pwd
                                ls -l Compose.yml
                
                                docker compose -f Compose.yml pull
                
                                docker compose -f Compose.yml up -d
                            '''
                        }
                    }
                }

        // stage('Deploy using Docker Compose') {
        //     steps {

        //         dir('ecommerce-microservices') {

        //             sh '''
        //               //  docker compose pull

        //                 docker compose up -d
        //             '''
        //         }
        //     }
        // }

       stage('Verify Deployment') {
            steps {
                dir('ecommerce-microservices') {
                    sh 'docker compose -f Compose.yml ps'
                }
            }
        }
    }

    post {
        success {
            echo 'E-commerce application deployed successfully!'
        }

        failure {
            echo 'E-commerce deployment failed!'
        }

        always {
            echo 'Pipeline execution completed!'
            }
        }
    }
