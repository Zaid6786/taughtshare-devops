variable "aws_region" {
  description = "AWS region where resourses will be provisioned"
  default = "ap-southeast-2"
}

variable "ami_id" {
  description = "AMI ID for EC2 instance "
  default = "ami-0b987af074c2b722b"
}

variable "instance_type" {
  description = "Instance type for EC2 instance"
  default = "c7i-flex.large"
}