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
                script {
                    if (isUnix()) {
                        sh '''
                            docker run --rm \
                                -v "$WORKSPACE:/workspace" \
                                -w /workspace \
                                node:22-alpine \
                                node --test
                        '''
                    } else {
                        withEnv([
                            'PATH+DOCKER=C:\\Program Files\\Docker\\Docker\\resources\\bin',
                            'DOCKER_HOST=npipe:////./pipe/dockerDesktopLinuxEngine'
                        ]) {
                            bat '''
                                @echo off
                                docker run --rm -v "%WORKSPACE%:/workspace" -w /workspace node:22-alpine node --test
                            '''
                        }
                    }
                }
            }
        }

        stage('Build Docker image') {
            steps {
                script {
                    if (isUnix()) {
                        sh 'docker build --pull -t "$DOCKERHUB_REPO:$BUILD_NUMBER" .'
                    } else {
                        withEnv([
                            'PATH+DOCKER=C:\\Program Files\\Docker\\Docker\\resources\\bin',
                            'DOCKER_HOST=npipe:////./pipe/dockerDesktopLinuxEngine'
                        ]) {
                            bat 'docker build --pull -t "%DOCKERHUB_REPO%:%BUILD_NUMBER%" .'
                        }
                    }
                }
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
                    script {
                        if (isUnix()) {
                            sh '''
                                set +x
                                trap 'docker logout >/dev/null 2>&1 || true' EXIT
                                printf '%s' "$DOCKERHUB_TOKEN" |
                                    docker login --username "$DOCKERHUB_USER" --password-stdin
                                docker push "$DOCKERHUB_REPO:$BUILD_NUMBER"
                            '''
                        } else {
                            withEnv([
                                'PATH+DOCKER=C:\\Program Files\\Docker\\Docker\\resources\\bin',
                                'DOCKER_HOST=npipe:////./pipe/dockerDesktopLinuxEngine'
                            ]) {
                                bat '''
                                    @echo off
                                    powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference = 'Stop'; try { $env:DOCKERHUB_TOKEN | docker login --username $env:DOCKERHUB_USER --password-stdin; if ($LASTEXITCODE -ne 0) { throw 'Docker Hub login failed.' }; docker push ($env:DOCKERHUB_REPO + ':' + $env:BUILD_NUMBER); if ($LASTEXITCODE -ne 0) { throw 'Docker Hub image push failed.' } } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 } finally { docker logout | Out-Null }"
                                '''
                            }
                        }
                    }
                }
            }
        }
    }
}
