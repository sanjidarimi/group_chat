export const groupSwaggerSchemas = {
  CreateGroupRequest: {
    type: 'object',
    required: ['name'],
    properties: {
      name: {
        type: 'string',
        minLength: 1,
        example: 'Backend Engineering',
      },
    },
  },
  Group: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c0d',
      },
      name: {
        type: 'string',
        example: 'Backend Engineering',
      },
      inviteCode: {
        type: 'string',
        example: 'a1b2c3d4e5f6',
      },
      createdBy: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c01',
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
        example: '2026-12-06T00:00:00.000Z',
      },
    },
  },
  CreateGroupSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Group created successfully',
      },
      data: {
        $ref: '#/components/schemas/Group',
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  GroupListItem: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c0d',
      },
      name: {
        type: 'string',
        example: 'Backend Engineering',
      },
      inviteCode: {
        type: 'string',
        example: 'a1b2c3d4e5f6',
      },
      createdBy: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c01',
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
        example: '2026-12-06T00:00:00.000Z',
      },
      role: {
        type: 'string',
        enum: ['ADMIN', 'MEMBER'],
        example: 'ADMIN',
      },
      joinedAt: {
        type: 'string',
        format: 'date-time',
        example: '2026-12-06T00:00:00.000Z',
      },
    },
  },
  ListGroupsSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Groups retrieved successfully',
      },
      data: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/GroupListItem',
        },
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  GroupMemberItem: {
    type: 'object',
    properties: {
      userId: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c01',
      },
      role: {
        type: 'string',
        enum: ['ADMIN', 'MEMBER'],
        example: 'ADMIN',
      },
      joinedAt: {
        type: 'string',
        format: 'date-time',
        example: '2026-12-06T00:00:00.000Z',
      },
    },
  },
  GroupDetails: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c0d',
      },
      name: {
        type: 'string',
        example: 'Backend Engineering',
      },
      inviteCode: {
        type: 'string',
        example: 'a1b2c3d4e5f6',
      },
      createdBy: {
        type: 'string',
        example: '665f1a2b3c4d5e6f7a8b9c01',
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
        example: '2026-12-06T00:00:00.000Z',
      },
      members: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/GroupMemberItem',
        },
      },
    },
  },
  GetGroupSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Group details retrieved successfully',
      },
      data: {
        $ref: '#/components/schemas/GroupDetails',
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  JoinGroupRequest: {
    type: 'object',
    required: ['inviteCode'],
    properties: {
      inviteCode: {
        type: 'string',
        minLength: 1,
        example: 'a1b2c3d4e5f6',
      },
    },
  },
  JoinGroupSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Joined group successfully',
      },
      data: {
        $ref: '#/components/schemas/Group',
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  RenameGroupSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Group renamed successfully',
      },
      data: {
        $ref: '#/components/schemas/Group',
      },
      meta: {
        nullable: true,
        example: null,
      },
    },
  },
  DeleteGroupSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Group deleted successfully',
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
  LeaveGroupSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Left group successfully',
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
  TransferAdminRequest: {
    type: 'object',
    required: ['userId'],
    properties: {
      userId: {
        type: 'string',
        minLength: 1,
        example: '665f1a2b3c4d5e6f7a8b9c02',
      },
    },
  },
  TransferAdminSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Admin role transferred successfully',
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
  RemoveMemberSuccessResponse: {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Member removed successfully',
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
} as const;

export const groupSwaggerPaths = {
  '/api/groups': {
    post: {
      tags: ['Groups'],
      summary: 'Create a new group',
      description:
        'Protected endpoint to create a group with a unique inviteCode and assign the creator as ADMIN.',
      security: [{ AuthorizationToken: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/CreateGroupRequest',
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Group created successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateGroupSuccessResponse',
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
      },
    },
    get: {
      tags: ['Groups'],
      summary: 'List groups the authenticated user belongs to',
      description:
        'Protected endpoint returning groups where the current user has an active GroupMember record.',
      security: [{ AuthorizationToken: [] }],
      responses: {
        200: {
          description: 'Groups retrieved successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ListGroupsSuccessResponse',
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
      },
    },
  },
  '/api/groups/{groupId}': {
    get: {
      tags: ['Groups'],
      summary: 'Get group details and member list',
      description: 'Protected endpoint accessible only to members of the group.',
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
      responses: {
        200: {
          description: 'Group details retrieved successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/GetGroupSuccessResponse',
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
        404: {
          description: 'Group not found',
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
    patch: {
      tags: ['Groups'],
      summary: 'Rename a group (admin only)',
      description: 'Protected endpoint restricted to the group ADMIN to update the group name.',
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
              $ref: '#/components/schemas/CreateGroupRequest',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Group renamed successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/RenameGroupSuccessResponse',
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
          description: 'Forbidden — ADMIN role required',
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
      tags: ['Groups'],
      summary: 'Delete a group and its associated data (admin only)',
      description:
        'Protected endpoint restricted to the group ADMIN to delete the group, members, and messages.',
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
      responses: {
        200: {
          description: 'Group deleted successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/DeleteGroupSuccessResponse',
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
          description: 'Forbidden — ADMIN role required',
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
  '/api/groups/join': {
    post: {
      tags: ['Groups'],
      summary: 'Join a group using an invite code',
      description:
        'Protected endpoint that validates the invite code, adds the user as MEMBER, and creates a SYSTEM join message.',
      security: [{ AuthorizationToken: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/JoinGroupRequest',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Joined group successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/JoinGroupSuccessResponse',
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
        404: {
          description: 'Invalid invite code',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        409: {
          description: 'User is already a member of this group',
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
  '/api/groups/{groupId}/leave': {
    post: {
      tags: ['Groups'],
      summary: 'Leave a group',
      description:
        'Protected endpoint for a group member to leave. Sole ADMIN must transfer admin role or delete the group first.',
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
      responses: {
        200: {
          description: 'Left group successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/LeaveGroupSuccessResponse',
              },
            },
          },
        },
        400: {
          description: 'Sole admin cannot leave without transferring admin or deleting group',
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
  '/api/groups/{groupId}/admin': {
    patch: {
      tags: ['Groups'],
      summary: 'Transfer ADMIN role to another group member (admin only)',
      description:
        'Protected endpoint restricted to the group ADMIN to transfer ADMIN ownership to another member.',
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
              $ref: '#/components/schemas/TransferAdminRequest',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Admin role transferred successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/TransferAdminSuccessResponse',
              },
            },
          },
        },
        400: {
          description: 'Invalid request body or self-transfer attempt',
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
          description: 'Forbidden — ADMIN role required',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        404: {
          description: 'Target user is not a member of this group',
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
  '/api/groups/{groupId}/members/{userId}': {
    delete: {
      tags: ['Groups'],
      summary: 'Remove a member from a group (admin only)',
      description:
        'Protected endpoint restricted to the group ADMIN to remove a MEMBER, create a SYSTEM message, and emit member:removed.',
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
          name: 'userId',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'Target member User ID',
        },
      ],
      responses: {
        200: {
          description: 'Member removed successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/RemoveMemberSuccessResponse',
              },
            },
          },
        },
        400: {
          description: 'Cannot remove the group ADMIN',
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
          description: 'Forbidden — ADMIN role required',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        404: {
          description: 'Target user is not a member of this group',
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
