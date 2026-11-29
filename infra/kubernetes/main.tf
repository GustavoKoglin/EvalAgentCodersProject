terraform {
  required_version = ">= 1.10, < 2.0"
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.6.0"
    }
  }
}

provider "kubernetes" {
  config_path    = pathexpand(var.kubeconfig)
  config_context = var.context
}

variable "kubeconfig" {
  type    = string
  default = "~/.kube/config"
}

variable "context" { type = string }
variable "image" { type = string }
variable "namespace" {
  type    = string
  default = "ressonar"
}
variable "replicas" {
  type    = number
  default = 2
}

locals { labels = { app = "ressonar" } }

resource "kubernetes_deployment_v1" "app" {
  metadata {
    name      = "ressonar"
    namespace = var.namespace
    labels    = local.labels
  }
  spec {
    replicas = var.replicas
    selector { match_labels = local.labels }
    template {
      metadata { labels = local.labels }
      spec {
        automount_service_account_token = false
        security_context {
          run_as_non_root = true
          run_as_user     = 1000
          run_as_group    = 1000
          seccomp_profile { type = "RuntimeDefault" }
        }
        container {
          name              = "web"
          image             = var.image
          image_pull_policy = "IfNotPresent"
          port { container_port = 3000 }
          env_from {
            secret_ref { name = "ressonar-runtime" }
          }
          security_context {
            allow_privilege_escalation = false
            capabilities { drop = ["ALL"] }
          }
          liveness_probe {
            http_get {
              path = "/api/health/live"
              port = 3000
            }
            initial_delay_seconds = 10
          }
          readiness_probe {
            http_get {
              path = "/api/health/ready"
              port = 3000
            }
            timeout_seconds = 5
          }
          resources {
            requests = { cpu = "100m", memory = "128Mi" }
            limits   = { cpu = "1", memory = "512Mi" }
          }
        }
      }
    }
  }
  timeouts { create = "5m" }
}

resource "kubernetes_service_v1" "app" {
  metadata {
    name      = "ressonar"
    namespace = var.namespace
  }
  spec {
    selector = local.labels
    port {
      port        = 80
      target_port = 3000
    }
    type = "ClusterIP"
  }
}
