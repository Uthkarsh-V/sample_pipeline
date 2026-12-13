pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
    }

    parameters {
        string(
            name: 'DOCKERHUB_REPO',
            defaultValue: 'uthkarshgowda/devops-pipeline-demo',
            description: 'Docker Hub repository, for example yourname/devops-pipeline-demo'
        )
    }

    stages {
        stage('Checkout from GitHub') {
            steps {
                checkout scm
            }
        }

        stage('Validate settings') {
            steps {
                script {
                    if (!(params.DOCKERHUB_REPO ==~ /[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*/)) {
                        error('Set DOCKERHUB_REPO to a valid Docker Hub repository (username/repository).')
                    }
                    env.DOCKERHUB_REPO = params.DOCKERHUB_REPO
                }
            }
        }

        stage('Test') {
            steps {
                sh '''
                    docker run --rm \
                        -v "$WORKSPACE:/workspace" \
                        -w /workspace \
                        node:22-alpine \
                        node --test
                '''
            }
        }

        stage('Build Docker image') {
            steps {
                sh 'docker build --pull -t "$DOCKERHUB_REPO:$BUILD_NUMBER" .'
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x
                        trap 'docker logout >/dev/null 2>&1 || true' EXIT
                        printf '%s' "$DOCKERHUB_TOKEN" |
                            docker login --username "$DOCKERHUB_USER" --password-stdin
                        docker push "$DOCKERHUB_REPO:$BUILD_NUMBER"
                    '''
                }
            }
        }
    }
}
