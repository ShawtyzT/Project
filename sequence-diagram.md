# Sequence Diagram - One Chat System

## 1. User Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Database
    participant JWT

    User->>Frontend: 1. Login (username, password)
    Frontend->>Backend: 2. POST /api/auth/login
    Backend->>Database: 3. Query user credentials
    Database-->>Backend: 4. Return user data
    Backend->>JWT: 5. Generate JWT token
    JWT-->>Backend: 6. Return token
    Backend-->>Frontend: 7. Return token + user info
    Frontend->>Frontend: 8. Store token in localStorage
    Frontend-->>User: 9. Redirect to Dashboard
```

## 2. Chat Message Flow

```mermaid
sequenceDiagram
    participant Customer
    participant Channel (FB/LINE/WA)
    participant Backend
    participant Socket.io
    participant Agent
    participant AI Service
    participant Database

    Customer->>Channel: 1. Send message
    Channel->>Backend: 2. Webhook notification
    Backend->>Database: 3. Save message
    Backend->>Socket.io: 4. Emit new message
    Socket.io-->>Agent: 5. Real-time notification
    Agent->>Backend: 6. View chat
    Backend->>Database: 7. Fetch chat history
    Database-->>Backend: 8. Return messages
    Backend-->>Agent: 9. Display chat
    Agent->>Backend: 10. Send reply
    Backend->>AI Service: 11. (Optional) Generate AI suggestion
    AI Service-->>Backend: 12. Return suggestion
    Backend->>Database: 13. Save reply
    Backend->>Socket.io: 14. Emit reply
    Socket.io-->>Customer: 15. Deliver via channel
```

## 3. AI Auto Response Flow

```mermaid
sequenceDiagram
    participant Customer
    participant Backend
    participant AutoResponseService
    participant AIService
    participant Database

    Customer->>Backend: 1. New message
    Backend->>AutoResponseService: 2. Check auto-response rules
    AutoResponseService->>AutoResponseService: 3. Match keywords
    alt Keyword matched
        AutoResponseService->>Database: 4. Get template response
        Database-->>AutoResponseService: 5. Return template
        AutoResponseService-->>Backend: 6. Return response
    else No match, use AI
        AutoResponseService->>AIService: 7. Generate AI response
        AIService->>AIService: 8. Process with OpenAI
        AIService-->>AutoResponseService: 9. Return AI response
        AutoResponseService->>Database: 10. Save AI usage
        AutoResponseService-->>Backend: 11. Return response
    end
    Backend->>Customer: 12. Send auto response
```

## 4. Quick Replies Flow

```mermaid
sequenceDiagram
    participant Agent
    participant Frontend
    participant QuickRepliesManager
    participant ChatInput

    Agent->>Frontend: 1. Press "/" key
    Frontend->>QuickRepliesManager: 2. Open Quick Replies panel
    QuickRepliesManager-->>Frontend: 3. Display available replies
    Agent->>QuickRepliesManager: 4. Type shortcut (e.g., "/g")
    QuickRepliesManager->>QuickRepliesManager: 5. Find matching reply
    QuickRepliesManager->>ChatInput: 6. Insert reply text
    ChatInput-->>Agent: 7. Display in input field
    Agent->>Frontend: 8. Send message
```

## 5. SLA Management Flow

```mermaid
sequenceDiagram
    participant NewChat
    participant SLAManager
    participant Database
    participant Timer
    participant Agent
    participant Notification

    NewChat->>SLAManager: 1. Chat created
    SLAManager->>SLAManager: 2. Determine SLA rule
    SLAManager->>Database: 3. Create SLA record
    SLAManager->>Timer: 4. Start countdown
    Timer->>SLAManager: 5. Update every second
    SLAManager->>SLAManager: 6. Check deadline
    alt Near deadline (30% remaining)
        SLAManager->>Notification: 7. Warning alert
        Notification-->>Agent: 8. Show warning
    else Deadline passed
        SLAManager->>Notification: 9. Danger alert
        Notification-->>Agent: 10. Show danger alert
    end
    Agent->>SLAManager: 11. First response sent
    SLAManager->>Database: 12. Mark first response met
    SLAManager->>Timer: 13. Stop first response timer
```

## 6. Knowledge Base Search Flow

```mermaid
sequenceDiagram
    participant Agent
    participant Frontend
    participant KnowledgeBaseManager
    participant Database

    Agent->>Frontend: 1. Search in Knowledge Base
    Frontend->>KnowledgeBaseManager: 2. Query search
    KnowledgeBaseManager->>Database: 3. Search articles
    Database-->>KnowledgeBaseManager: 4. Return matching articles
    KnowledgeBaseManager-->>Frontend: 5. Display results
    Agent->>KnowledgeBaseManager: 6. Select article
    KnowledgeBaseManager->>KnowledgeBaseManager: 7. Extract content
    KnowledgeBaseManager->>Frontend: 8. Insert to chat input
    Frontend-->>Agent: 9. Display in input field
```

## 7. Priority Queue Flow

```mermaid
sequenceDiagram
    participant NewChat
    participant PriorityQueueManager
    participant Database
    participant Agent

    NewChat->>PriorityQueueManager: 1. New chat received
    PriorityQueueManager->>PriorityQueueManager: 2. Analyze keywords
    PriorityQueueManager->>PriorityQueueManager: 3. Auto-assign priority
    PriorityQueueManager->>Database: 4. Save priority
    PriorityQueueManager->>Agent: 5. Display in priority queue
    Agent->>PriorityQueueManager: 6. Drag & drop to change priority
    PriorityQueueManager->>Database: 7. Update priority
    Database-->>PriorityQueueManager: 8. Confirm update
    PriorityQueueManager-->>Agent: 9. Update UI
```

## 8. Translation Flow

```mermaid
sequenceDiagram
    participant Agent
    participant TranslationManager
    participant TranslationAPI
    participant ChatInput

    Agent->>TranslationManager: 1. Open translation panel
    Agent->>TranslationManager: 2. Enter text to translate
    Agent->>TranslationManager: 3. Select target language
    Agent->>TranslationManager: 4. Click translate
    TranslationManager->>TranslationAPI: 5. Send translation request
    TranslationAPI-->>TranslationManager: 6. Return translated text
    TranslationManager-->>Agent: 7. Display translation
    Agent->>TranslationManager: 8. Click "Use this text"
    TranslationManager->>ChatInput: 9. Insert translated text
    ChatInput-->>Agent: 10. Display in input field
```

## 9. Real-time Chat Flow (Socket.io)

```mermaid
sequenceDiagram
    participant Agent1
    participant Agent2
    participant Socket.io
    participant Backend
    participant Database

    Agent1->>Socket.io: 1. Connect & join room
    Agent2->>Socket.io: 2. Connect & join room
    Agent1->>Socket.io: 3. Send message
    Socket.io->>Backend: 4. Process message
    Backend->>Database: 5. Save message
    Backend->>Socket.io: 6. Broadcast to room
    Socket.io-->>Agent2: 7. Receive message
    Socket.io-->>Agent1: 8. Confirm delivery
    Agent1->>Socket.io: 9. Typing indicator
    Socket.io-->>Agent2: 10. Show typing indicator
```

## 10. Workflow Automation Flow

```mermaid
sequenceDiagram
    participant Trigger
    participant WorkflowEngine
    participant ConditionChecker
    participant ActionExecutor
    participant Backend

    Trigger->>WorkflowEngine: 1. Event triggered
    WorkflowEngine->>ConditionChecker: 2. Check conditions
    ConditionChecker-->>WorkflowEngine: 3. Condition result
    alt Condition met
        WorkflowEngine->>ActionExecutor: 4. Execute action
        ActionExecutor->>Backend: 5. Perform action (send message, assign, etc.)
        Backend-->>ActionExecutor: 6. Action completed
        ActionExecutor-->>WorkflowEngine: 7. Confirm execution
    else Condition not met
        WorkflowEngine->>WorkflowEngine: 8. Skip action
    end
```

## System Architecture Overview

```
┌─────────────┐
│   Customer  │
│  (FB/LINE)  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│         Backend API Server          │
│  ┌──────────┐  ┌─────────────────┐ │
│  │ Express  │  │   Socket.io     │ │
│  └────┬─────┘  └────────┬────────┘ │
│       │                 │          │
│  ┌────▼─────────────────▼──────┐  │
│  │      Controllers            │  │
│  │  - AuthController           │  │
│  │  - ChatController           │  │
│  │  - AIController             │  │
│  └────┬────────────────────────┘  │
│       │                            │
│  ┌────▼────────┐  ┌─────────────┐ │
│  │  Services   │  │  Middleware │ │
│  │  - AIService│  │  - Auth     │ │
│  │  - AutoResp │  │  - Role     │ │
│  └────┬────────┘  └─────────────┘ │
└───────┼────────────────────────────┘
        │
        ▼
┌───────────────┐
│   Database    │
│   (MySQL)     │
└───────────────┘
        │
        ▼
┌───────────────┐
│  OpenAI API   │
│  (External)   │
└───────────────┘
```

## Data Flow Summary

1. **Authentication**: User → Frontend → Backend → Database → JWT → Frontend
2. **Chat Messages**: Customer → Channel → Backend → Database → Socket.io → Agent
3. **AI Response**: Message → AutoResponseService → AIService → Response → Customer
4. **Real-time Updates**: Event → Socket.io → All Connected Clients
5. **Priority Management**: Chat → PriorityQueueManager → Database → UI Update
6. **SLA Tracking**: Chat → SLAManager → Timer → Notification → Agent

## Key Components

- **Frontend**: React-like vanilla JS with modular components
- **Backend**: Node.js + Express.js RESTful API
- **Real-time**: Socket.io for live updates
- **Database**: MySQL/MariaDB for persistent storage
- **AI**: OpenAI API integration for auto-responses
- **Authentication**: JWT-based stateless authentication

