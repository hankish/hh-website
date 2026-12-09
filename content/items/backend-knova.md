---
type: card-hero
title: Scalable Learning Data Pipeline
subtitle: Knova
icon: ../media/knova-logo.png
image: ../media/knova-hub-list-view.png
contentfulId: FqQnd2hjEzPQ3xJBKAHWX
---

Knova is my startup's newest product. It is still in a pre-release stage, but it's been quite an undertaking to get it to this point.

Knova is a distributed learning data pipeline able to process millions of events per second, integrate with hundreds of business systems and utilize machine learning APIs to scalably transform learning data into artifacts like digital badges. I've been responsible for working with our launch partners to define the initial feature set while also building out the long term strategy for the product. I've also architected the implementation, made all key technology decisions and developed the design of each component of the system.

Under the hood, Knova is built on top of the Google Cloud Platform. We're using a microservices architecture which is language agnostic (currently a mix of ruby and node). The services use gRPC to communicate directly and Google PubSub to communicate asynchronously. The public-facing gRPC services are then transcoded into restful JSON APIs to power web apps and vendor integrations.
