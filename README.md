# GitHub → Jenkins → Docker Hub demo

A small, dependency-free Node.js web app and Jenkins pipeline. On each Jenkins build it checks out this GitHub repository, runs the test in a Node container, builds the app image, and pushes a build-number tag to Docker Hub.

## What you need

- A GitHub repository containing these files.
- Jenkins with the **Pipeline** and **Credentials Binding** plugins.
- A Linux Jenkins agent with Git, Docker CLI, and permission to use a running Docker daemon.
- A Docker Hub repository and a Docker Hub access token.

The pipeline uses Docker-in-Docker only in the sense that Jenkins runs Docker commands; the Jenkins agent must have Docker installed and be able to access its daemon. The test itself runs inside `node:22-alpine`.

## One-time setup

1. While signed in to GitHub, create an empty **public** repository named `jenkins-dockerhub-pipeline-demo`, then publish this folder to its `main` branch:

   ```sh
   git init
   git add .
   git commit -m "Add Jenkins Docker Hub demo pipeline"
   git branch -M main
   git remote add origin https://github.com/Uthkarsh-V/jenkins-dockerhub-pipeline-demo.git
   git push -u origin main
   ```

   Authenticate with GitHub using your configured Git credential manager or SSH; do not put a token in the remote URL. Run these commands from this project folder.
2. In Jenkins, add a **Username with password** credential:
   - ID: `dockerhub-creds`
   - Username: your Docker Hub username
   - Password: a Docker Hub access token (recommended), not your account password
3. Create a **Pipeline** job. Under **Pipeline**, choose **Pipeline script from SCM**, select **Git**, enter your GitHub repository URL, and set the branch to `*/main`. Configure GitHub credentials there only if the repository is private.
4. Ensure the Jenkins agent has Docker daemon access. No Docker Hub secret belongs in the repository or Jenkinsfile.

## Demonstrate the pipeline

1. Click **Build with Parameters** and enter `your-dockerhub-username/devops-pipeline-demo` for `DOCKERHUB_REPO` (use a repository that exists in your Docker Hub account).
2. Show the stages in Jenkins: checkout, settings validation, tests, Docker image build, and Docker Hub push.
3. In Docker Hub, show the image tagged with the Jenkins build number.
4. Run the published image locally:

   ```sh
   docker pull your-dockerhub-username/devops-pipeline-demo:<build-number>
   docker run --rm -p 3000:3000 your-dockerhub-username/devops-pipeline-demo:<build-number>
   ```

5. Open `http://localhost:3000/` to show the app, and `http://localhost:3000/health` to show its health response.

Each successful build publishes a unique `<build-number>` tag, making it easy to identify which Jenkins run produced the image.
