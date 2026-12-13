# GitHub → Jenkins → Docker Hub

A small, dependency-free Node.js web app and Jenkins pipeline. On each Jenkins build it checks out this GitHub repository, runs the test in a Node container, builds the app image, and pushes a build-number tag to Docker Hub.

## What you need

- A GitHub repository containing these files.
- Jenkins with the **Pipeline** and **Credentials Binding** plugins.
- A Windows or Linux Jenkins agent with Git, Docker CLI, and permission to use a running Docker daemon.
- A Docker Hub repository and a Docker Hub access token.

Jenkins runs Docker commands on its agent; it does not run a Docker daemon inside Jenkins. The test itself runs inside `node:22-alpine`. On Windows, the Jenkinsfile uses the standard Docker Desktop CLI install path and the `desktop-linux` named pipe; adjust those values if Docker Desktop is installed elsewhere. The Jenkins service account must be able to access that pipe. A Jenkins service running as `LocalSystem` may not be able to access a Docker Desktop daemon running under a signed-in user; use a properly configured agent or a Linux agent if access is denied. Windows image publishing uses the built-in `powershell.exe` command.

## One-time setup

1. Use this demo's GitHub repository: `https://github.com/Uthkarsh-V/sample_pipeline`, branch `main`.
2. In Jenkins, add a **Username with password** credential:
   - ID: `dockerhub-creds`
   - Username: `uthkarshgowda`
   - Password: a Docker Hub access token (recommended), not your account password
3. Create a **Pipeline** job. Under **Pipeline**, choose **Pipeline script from SCM**, select **Git**, enter `https://github.com/Uthkarsh-V/sample_pipeline`, set the branch to `*/main`, and set the script path to `Jenkinsfile`. Configure GitHub credentials there only if the repository is private.
4. Ensure the Jenkins agent has Docker daemon access. No Docker Hub secret belongs in the repository or Jenkinsfile.

## Demonstrate the pipeline

1. Click **Build with Parameters** and use the default `uthkarshgowda/devops-pipeline-demo` for `DOCKERHUB_REPO` (create this repository in Docker Hub first if it does not exist).
2. Show the stages in Jenkins: checkout, settings validation, tests, Docker image build, and Docker Hub push.
3. In Docker Hub, show the image tagged with the Jenkins build number.
4. Run the published image locally:

   ```sh
   docker pull uthkarshgowda/devops-pipeline-demo:<build-number>
   docker run --rm -p 3000:3000 uthkarshgowda/devops-pipeline-demo:<build-number>
   ```

5. Open `http://localhost:3000/` to show the app, and `http://localhost:3000/health` to show its health response.

Each successful build publishes a unique `<build-number>` tag, making it easy to identify which Jenkins run produced the image.
