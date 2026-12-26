// Case studies. To add one, append an object to CASES and commit. No other code changes are needed.
// `detail` is optional: without it the case page shows only the summary.
// NOTE: the three entries below are the template's demo content. Replace them with real client work.
export type CaseResult = { label: string; value: number; suffix: string; detailLabel?: string; text?: string };
export type CaseDetail = {
  client: string; duration: string; tags: string[]; summary: string[];
  challengeIntro: string; challenges: { title: string; text: string }[];
  solutionIntro: string; solutions: { title: string; text: string }[];
  resultsIntro: string; conclusion: string[];
};
export type CaseStudy = {
  slug: string; industry: string; title: string; summary: string;
  heroTitle?: string; heroText?: string; detailIndustry?: string;
  results: CaseResult[]; detail?: CaseDetail;
};

export const CASES: CaseStudy[] = [
  {
    "slug": "ai-powered-ecommerce-automation",
    "industry": "E-commerce Retail",
    "title": "AI-Powered E-commerce Automation",
    "summary": "A fast-growing online retailer was struggling to manage increasing order volumes and customer inquiries.",
    "results": [
      {
        "label": "Faster order processing",
        "value": 45,
        "suffix": "%",
        "detailLabel": "Faster order processing",
        "text": "Automated workflows eliminated manual processing steps."
      },
      {
        "label": "Reduction in manual tasks",
        "value": 60,
        "suffix": "%",
        "detailLabel": "Reduction in Manual Tasks",
        "text": "Routine operational tasks were handled automatically."
      },
      {
        "label": "Improvement in customer satisfaction",
        "value": 30,
        "suffix": "%",
        "detailLabel": "Increase in Satisfaction",
        "text": "Customers received faster responses and improved service."
      },
      {
        "label": "Automated customer support",
        "value": 24,
        "suffix": "/7",
        "detailLabel": "Customer Support Availability",
        "text": "The AI chatbot handled customer inquiries around the clock."
      }
    ],
    "heroTitle": "AI-Powered Automation for a Fast-Growing E-commerce Retailer",
    "heroText": "A fast-growing online retailer was struggling to manage increasing order volumes and customer inquiries.",
    "detailIndustry": "E-commerce & Online Retail",
    "detail": {
      "client": "Mid-size online retail company.",
      "duration": "4 months",
      "tags": [
        "AI automation consulting",
        "Workflow automation",
        "Chatbot integration",
        "Data analytics"
      ],
      "summary": [
        "As the client’s online store experienced rapid growth, their operational processes struggled to keep up with increasing demand. Order management, inventory tracking, and customer service inquiries were handled manually, which created inefficiencies and slowed down operations.",
        "The company partnered with 3x Agentic to design an AI-driven automation system capable of streamlining internal workflows, improving customer support, and enabling scalable operations.",
        "The goal was to reduce manual workload, improve operational efficiency, and enhance the overall customer experience."
      ],
      "challengeIntro": "The company faced several operational challenges as their customer base expanded.",
      "challenges": [
        {
          "title": "Manual Order Processing",
          "text": "Orders were processed manually across multiple systems, which increased the risk of delays and human error."
        },
        {
          "title": "Customer Support Overload",
          "text": "The support team was overwhelmed with repetitive inquiries related to order status, shipping updates, and return policies."
        },
        {
          "title": "Inventory Management Issues",
          "text": "Lack of real-time inventory tracking led to occasional stock inconsistencies and delayed fulfillment."
        },
        {
          "title": "Limited Data Insights",
          "text": "The company lacked advanced analytics tools to monitor sales performance and predict demand trends."
        }
      ],
      "solutionIntro": "The 3x Agentic team designed and implemented a comprehensive AI-powered automation system tailored to the client’s operations.",
      "solutions": [
        {
          "title": "Intelligent Order Processing",
          "text": "We developed an automated workflow that connects the client’s e-commerce platform with inventory management and fulfillment systems. This allowed orders to be processed automatically and updated in real time."
        },
        {
          "title": "AI Customer Support Chatbot",
          "text": "A conversational AI chatbot was integrated into the company’s website to answer frequently asked questions, provide order tracking information, and assist customers with common support requests."
        },
        {
          "title": "Smart Inventory Monitoring",
          "text": "An AI-driven inventory management system was implemented to monitor stock levels and provide predictive insights into product demand."
        },
        {
          "title": "Data Analytics Dashboard",
          "text": "A centralized analytics dashboard was created to help the company track sales performance, customer behavior, and operational metrics."
        }
      ],
      "resultsIntro": "The automation system significantly improved the company’s operational performance.",
      "conclusion": [
        "This project demonstrates how AI automation can transform e-commerce operations by reducing manual workload, improving customer experience, and enabling scalable growth.",
        "By implementing intelligent systems that integrate data, workflows, and customer interactions, the client was able to create a more efficient and future-ready business operation."
      ]
    }
  },
  {
    "slug": "intelligent-customer-support-chatbot",
    "industry": "SaaS Tech Company",
    "title": "Intelligent Customer Support Chatbot",
    "summary": "A software company faced a rapidly growing volume of customer support requests. Their support team struggled to respond quickly.",
    "results": [
      {
        "label": "Support queries automated",
        "value": 70,
        "suffix": "%"
      },
      {
        "label": "Faster response times",
        "value": 50,
        "suffix": "%"
      },
      {
        "label": "Reduction in support workload",
        "value": 40,
        "suffix": "%"
      },
      {
        "label": "Customer assistance availability",
        "value": 24,
        "suffix": "/7"
      }
    ]
  },
  {
    "slug": "ai-driven-marketing-analytics-platform",
    "industry": "Digital Marketing Agency",
    "title": "AI-Driven Marketing Analytics Platform",
    "summary": "A marketing agency needed better insights into campaign performance across multiple platforms.",
    "results": [
      {
        "label": "Improvement in campaign ROI",
        "value": 35,
        "suffix": "%"
      },
      {
        "label": "faster reporting process",
        "value": 60,
        "suffix": "%"
      },
      {
        "label": "Increase in client campaign",
        "value": 25,
        "suffix": "%"
      },
      {
        "label": "Real-time marketing insights",
        "value": 24,
        "suffix": "/7"
      }
    ]
  }
];

export const getCase = (slug: string) => CASES.find((c) => c.slug === slug);
