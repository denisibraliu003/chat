# Unified Chat

A shared inbox for reading and replying to conversations from multiple messaging platforms. The inbox brings those conversations together without merging their histories or mirroring replies across platforms.

## Language

### Accounts

**User**:
The person signed in to Unified Chat. Distinct from a **Platform Identity**, which is an account on a **Platform**.
_Avoid_: Account, member

**Sign-in Method**:
One way a **User** signs in, such as email and password or Google. Stored as a Better Auth account row. Not a **Platform Connection**.
_Avoid_: Account, provider, connection

### Platform access

**Platform**:
A messaging service such as Slack, Discord, or Telegram.
_Avoid_: Channel, connection

**Platform Connection**:
The access granted to the app for a specific account, workspace, or server on a **Platform**. Two Slack workspaces are two Platform Connections, not two Platforms.
_Avoid_: Account (unqualified), platform

**Platform Interest**:
A **Platform** the **User** said, during onboarding, they want in their **Unified Inbox**. It grants no access; it is not a **Platform Connection**.
_Avoid_: Selected platform, connection

**Platform Channel**:
A named or private space on a **Platform** that holds one or more **Platform Threads**, such as a Slack channel or a direct-message space.
_Avoid_: Channel (unqualified), conversation

**Platform Thread**:
The place on a **Platform** where one exchange happens and its replies go. Depending on the Platform, it may be a reply thread or the whole chat.
_Avoid_: Channel, conversation

**Platform Identity**:
The account representing a person or bot on a **Platform**. Matching display names do not establish that two Platform Identities belong to the same person.
_Avoid_: User (unqualified), display name

### Inbox and messages

**Unified Inbox**:
The shared view of **Conversations** from multiple **Platform Connections**.
_Avoid_: Channel list, merged chat

**Conversation**:
The **Unified Inbox** entry for one **Platform Thread** on one **Platform Connection**. The same person writing on two Platforms creates two Conversations, not one.
_Avoid_: Thread (for the inbox entry), channel

**Message**:
A single contribution to a **Conversation**, such as text or an attachment, attributed to a **Platform Identity**.
_Avoid_: Event, conversation

**Reply**:
A **Message** sent from the **Unified Inbox** back to the **Platform Thread** of the selected **Conversation**. It is not sent to the same person on other **Platforms**.
_Avoid_: Broadcast, mirror
