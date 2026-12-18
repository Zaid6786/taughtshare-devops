// Shared file should be added in jenkins settings befor using it shared_ lib repo from Github
// Full CI process Jenkinsfile for taughtshare-CI
@Library('shared')
pipeline {
    agent any

    environment{
        SONAR_HOME = tool "Sonar" // Need to use the same name that you added in Jenkins settings
    }

    parameters {
        string(name: 'FRONTEND_DOCKER_TAG', defaultValue: '', description: 'Setting docker image for latest push ')
        string(name: 'BACKEND_DOCKER_TAG', defaultValue: '', description: 'Setting docker image for latest push ')
    }

    stages{
        stage ("Validate Parameters"){
            steps{
                script{
                    if (params.FRONTEND_DOCKER_TAG == '' || params.BACKEND_DOCKER_TAG == ''){
                        error("FRONTEND_DOCKER_TAG and BACKEND_DOCKER_TAG must be provided")
                    }
                }
            }
        }

        stage ("Workspace cleanup"){
            steps{
                script{
                    cleanWs() // Used to clean up after building
                }
            }
        }

        stage("Git: Code Checkout") {
            steps{
                script{
                    code_checkout("https://github.com/Zaid6786/thoughtshare-devops.git", "main")
                }
            }
        }

        stage("Trivy") {
            steps{
                script{
                    trivy_scan()
                }
            }
        }

        stage("OWASP: Dependency check"){
            steps{
                script{
                    owasp_dependency()
                }
            }
        }

        stage("SonarQube: Code Analysis") {
            steps{
                script{
                    sonarqube_analysis("Sonar","taughtshare","taughtshare") // SonarQubeAPI is the same name that you kept in jenkins settings
                }
            }
        }

        stage("SonarQube: code quality gates"){
            steps{
                script{
                    sonar_code_quality()
                }
            }
        }

        stage("Exporting envirnment variables"){
            parallel{
                stage("Backend env setup"){
                    steps{
                        script{
                            dir("Automations"){
                                sh "bash updatebackendnew.sh"
                            }
                        }
                    }
                }

                stage("Frontend env setup"){
                    steps{
                        script{
                            dir("Automations"){
                                sh "bash updatefrontendnew.sh"
                            }
                        }
                    }
                }
            }
        }

        stage("Automated Tests"){
            parallel{
                stage("Backend Unit Tests"){
                    steps{
                        script{
                            dir("thoughtshare-backend"){
                                sh "mvn -B test"
                            }
                        }
                    }
                }

                stage("Frontend Build & Tests"){
                    steps{
                        script{
                            dir("DevOps_app"){
                                sh "npm ci --no-audit --no-fund && npm run build && npm test -- --watch=false"
                            }
                        }
                    }
                }
            }
        }

        stage("Docker: Build Image"){
            steps{
                script{
                    dir('thoughtshare-backend'){
                        docker_build("taughtshare-backend-beta","${params.BACKEND_DOCKER_TAG}","")
                    }
                    dir('DevOps_app'){
                        docker_build("taughtshare-frontend-beta","${params.FRONTEND_DOCKER_TAG}","")
                    }
                }
            }
        }
    }

    post{
        success{
            archiveArtifacts artifacts: '*.xml,thoughtshare-backend/target/surefire-reports/*.xml', allowEmptyArchive: true, followSymlinks: false
            build job: "taughtshare-CD", parameters: [ // It will be triggering a new job if it is successfully build (in my case I kept job name as taughtshare-CD)
                string(name: 'FRONTEND_DOCKER_TAG', value: "${params.FRONTEND_DOCKER_TAG}"),
                string(name: 'BACKEND_DOCKER_TAG', value: "${params.BACKEND_DOCKER_TAG}")
            ]
        }
    }
}
