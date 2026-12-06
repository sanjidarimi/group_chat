export const messageSwaggerSchemas = {
  MessageSender: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c01',
      },
      name: {
        type: 'string',
        example: 'John Doe',
      },
      email: {
        type: 'string',
        format: 'email',
        example: 'john.doe@example.com',
      },
    },
  },
  MessageItem: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c99',
      },
      groupId: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c0d',
      },
      senderId: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c01',
      },
      content: {
        type: 'string',
        example: 'Hello everyone!',
      },
      type: {
        type: 'string',
        enum: ['TEXT', 'SYSTEM'],
        example: 'TEXT',
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
        example: '2026-12-06T00:00:00.000Z',
      },
      sender: {
        $ref: '#/components/schemas/MessageSender',
      },
    },
  },
  CreateMessageRequest: {
    type: 'object',
    required: ['content'],
    properties: {
      content: {
        type: 'string',
        minLength: 1,
        maxLength: 1000,
        example: 'Hello everyone!',
      },
    },
  },
  UpdateMessageRequest: {
    type: 'object',
    required: ['content'],
    properties: {
      content: {
        type: 'string',
        minLength: 1,
        maxLength: 1000,
        example: 'Hello everyone, edited!',
      },
    },
  },
  CreateMessageSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Message created successfully',
      },
      data: {
        $ref: '#/components/schemas/MessageItem',
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  UpdateMessageSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Message updated successfully',
      },
      data: {
        $ref: '#/components/schemas/MessageItem',
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  DeleteMessageSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Message deleted successfully',
      },
      data: {
        nullable: true,
        example: null,
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  GetGroupMessagesSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Messages retrieved successfully',
      },
      data: {
        type: 'object',
        properties: {
          messages: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/MessageItem',
            },
          },
          nextCursor: {
            type: 'string',
            nullable: true,
            example: '665f1a2b3c4d5e6f7a8b9c88',
          },
          hasMore: {
            type: 'boolean',
            example: true,
          },
        },
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
} as const;

export const messageSwaggerPaths = {
  '/api/groups/{groupId}/messages': {
    post: {
      tags: ['Messages'],
      summary: 'Create a text message in a group',
      description:
        'Protected endpoint accessible only to group members. The sender is derived from the authenticated user.',
      security: [{ AuthorizationToken: [] }],
      parameters: [
        {
          in: 'path',
          name: 'groupId',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Group ID',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/CreateMessageRequest',
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Message created successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateMessageSuccessResponse',
              },
            },
          },
        },
        400: {
          description: 'Invalid request body',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        401: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        403: {
          description: 'Forbidden — requester is not a member of the group',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
      },
    },
    get: {
      tags: ['Messages'],
      summary: 'Get paginated message history for a group',
      description:
        'Protected endpoint accessible only to group members using cursor-based pagination.',
      security: [{ AuthorizationToken: [] }],
      parameters: [
        {
          in: 'path',
          name: 'groupId',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Group ID',
        },
        {
          in: 'query',
          name: 'cursor',
          required: false,
          schema: {
            type: 'string',
          },
          description: 'Optional message ID cursor to fetch older messages',
        },
        {
          in: 'query',
          name: 'limit',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20,
          },
          description: 'Maximum number of messages to return (default 20)',
        },
      ],
      responses: {
        200: {
          description: 'Messages retrieved successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/GetGroupMessagesSuccessResponse',
              },
            },
          },
        },
        400: {
          description: 'Invalid query parameters',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        401: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        403: {
          description: 'Forbidden — requester is not a member of the group',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
      },
    },
  },
  '/api/groups/{groupId}/messages/{messageId}': {
    patch: {
      tags: ['Messages'],
      summary: 'Edit a text message',
      description:
        'Protected endpoint accessible only to the message sender. SYSTEM messages cannot be edited.',
      security: [{ AuthorizationToken: [] }],
      parameters: [
        {
          in: 'path',
          name: 'groupId',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Group ID',
        },
        {
          in: 'path',
          name: 'messageId',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Message ID',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/UpdateMessageRequest',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Message updated successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdateMessageSuccessResponse',
              },
            },
          },
        },
        400: {
          description: 'Invalid request body or SYSTEM message',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        401: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        403: {
          description: 'Forbidden — requester is not the message sender',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        404: {
          description: 'Message not found in this group',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
      },
    },
    delete: {
      tags: ['Messages'],
      summary: 'Delete a text message',
      description:
        'Protected endpoint accessible to the message sender or a group ADMIN. SYSTEM messages cannot be deleted.',
      security: [{ AuthorizationToken: [] }],
      parameters: [
        {
          in: 'path',
          name: 'groupId',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Group ID',
        },
        {
          in: 'path',
          name: 'messageId',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Message ID',
        },
      ],
      responses: {
        200: {
          description: 'Message deleted successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/DeleteMessageSuccessResponse',
              },
            },
          },
        },
        400: {
          description: 'SYSTEM message cannot be deleted',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        401: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        403: {
          description: 'Forbidden — requester is neither the sender nor an ADMIN',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        404: {
          description: 'Message not found in this group',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
      },
    },
  },
} as const;
