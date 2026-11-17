export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: "Rubik's Learn API",
    version: '1.0.0',
    description: "Tài liệu API tương tác cho dự án học giải Rubik (Rubik's Learn) theo phong cách Duolingo.",
    contact: {
      name: "Rubik's Learn Team",
      email: "support@rubikslearn.app"
    }
  },
  servers: [
    {
      url: 'http://localhost:3001',
      description: 'Local Development Server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Nhập JWT token nhận được khi login/register'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'f3b4c911-3d6a-45c1-8bb2-c7fca2341234' },
          email: { type: 'string', example: 'cuber@example.com' },
          username: { type: 'string', example: 'speedcuber99' },
          level: { type: 'integer', example: 3 },
          totalXP: { type: 'integer', example: 750 },
          streak: { type: 'integer', example: 5 },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      UserStats: {
        type: 'object',
        properties: {
          userId: { type: 'string', example: 'f3b4c911-3d6a-45c1-8bb2-c7fca2341234' },
          lessonsCompleted: { type: 'integer', example: 4 },
          totalPracticeTime: { type: 'integer', example: 1200 },
          bestTime: { type: 'number', example: 28.5 },
          currentStreak: { type: 'integer', example: 5 },
          longestStreak: { type: 'integer', example: 12 },
          achievements: { type: 'integer', example: 6 }
        }
      },
      RegisterRequest: {
        type: 'object',
        required: ['email', 'password', 'username'],
        properties: {
          email: { type: 'string', format: 'email', example: 'cuber@example.com' },
          password: { type: 'string', format: 'password', example: 'secret123' },
          username: { type: 'string', example: 'speedcuber99' }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'cuber@example.com' },
          password: { type: 'string', format: 'password', example: 'secret123' }
        }
      },
      UpdateUserRequest: {
        type: 'object',
        properties: {
          level: { type: 'integer', example: 4 },
          totalXP: { type: 'integer', example: 1200 },
          streak: { type: 'integer', example: 6 }
        }
      },
      LessonProgressPayload: {
        type: 'object',
        properties: {
          lessonId: { type: 'string', example: 'white-cross' },
          completed: { type: 'boolean', example: true },
          stars: { type: 'integer', example: 3 },
          score: { type: 'integer', example: 100 }
        }
      },
      PracticeSessionPayload: {
        type: 'object',
        properties: {
          scramble: { type: 'string', example: "R U R' U' F' U F" },
          solveTimeSeconds: { type: 'number', example: 32.4 },
          movesCount: { type: 'integer', example: 54 },
          completed: { type: 'boolean', example: true }
        }
      },
      ApiResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Operation completed successfully' }
        }
      },
      AuthResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          user: { $ref: '#/components/schemas/User' },
          token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
        }
      }
    }
  },
  tags: [
    { name: 'Auth', description: 'Đăng ký, Đăng nhập, Đăng xuất' },
    { name: 'Users', description: 'Quản lý thông tin hồ sơ và thống kê người dùng' },
    { name: 'Lessons', description: 'Danh sách bài học và trạng thái hoàn thành bài' },
    { name: 'Progress', description: 'Tiến độ học tập và tích lũy sao' },
    { name: 'Achievements', description: 'Huy hiệu thành tích và điều kiện mở khóa' },
    { name: 'Practice', description: 'Luyện tập giải Rubik và lưu lịch sử phiên tập' },
    { name: 'Leaderboard', description: 'Bảng xếp hạng toàn cầu và thứ hạng cá nhân' },
    { name: 'System', description: 'Kiểm tra trạng thái máy chủ' }
  ],
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Kiểm tra trạng thái máy chủ',
        responses: {
          '200': {
            description: 'Máy chủ hoạt động bình thường',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    message: { type: 'string', example: 'Rubiks Learn backend is running' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Đăng ký tài khoản mới',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Đăng ký thành công',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' }
              }
            }
          },
          '400': {
            description: 'Thiếu thông tin hoặc tài khoản đã tồn tại'
          }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Đăng nhập người dùng',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Đăng nhập thành công',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' }
              }
            }
          },
          '401': {
            description: 'Sai thông tin đăng nhập'
          }
        }
      }
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Đăng xuất tài khoản',
        responses: {
          '200': {
            description: 'Đăng xuất thành công',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' }
              }
            }
          }
        }
      }
    },
    '/api/users/{userId}': {
      get: {
        tags: ['Users'],
        summary: 'Lấy thông tin chi tiết người dùng theo ID',
        parameters: [
          {
            name: 'userId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'ID của người dùng'
          }
        ],
        responses: {
          '200': {
            description: 'Thông tin người dùng',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' }
              }
            }
          },
          '404': { description: 'Không tìm thấy người dùng' }
        }
      },
      put: {
        tags: ['Users'],
        summary: 'Cập nhật level, total XP, streak của người dùng',
        parameters: [
          {
            name: 'userId',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateUserRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Cập nhật thành công',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' }
              }
            }
          }
        }
      }
    },
    '/api/users/{userId}/stats': {
      get: {
        tags: ['Users'],
        summary: 'Lấy số liệu thống kê (streak, bài học đã xong, huy hiệu)',
        parameters: [
          {
            name: 'userId',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: 'Dữ liệu thống kê người dùng',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserStats' }
              }
            }
          }
        }
      }
    },
    '/api/lessons': {
      get: {
        tags: ['Lessons'],
        summary: 'Lấy danh sách tất cả các bài học Rubik',
        responses: {
          '200': {
            description: 'Danh sách bài học',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' }
              }
            }
          }
        }
      }
    },
    '/api/lessons/{lessonId}': {
      get: {
        tags: ['Lessons'],
        summary: 'Lấy chi tiết một bài học theo ID',
        parameters: [
          {
            name: 'lessonId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            example: 'white-cross'
          }
        ],
        responses: {
          '200': {
            description: 'Chi tiết bài học'
          }
        }
      }
    },
    '/api/lessons/{lessonId}/complete': {
      post: {
        tags: ['Lessons'],
        summary: 'Đánh dấu hoàn thành bài học',
        parameters: [
          {
            name: 'lessonId',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: 'Hoàn thành bài học thành công',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' }
              }
            }
          }
        }
      }
    },
    '/api/progress/lessons': {
      get: {
        tags: ['Progress'],
        summary: 'Lấy danh sách tiến trình các bài học',
        responses: {
          '200': {
            description: 'Tiến trình bài học'
          }
        },
        security: [{ bearerAuth: [] }]
      },
      post: {
        tags: ['Progress'],
        summary: 'Lưu hoặc cập nhật tiến trình bài học',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LessonProgressPayload' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Đã lưu tiến trình thành công'
          }
        },
        security: [{ bearerAuth: [] }]
      }
    },
    '/api/achievements': {
      get: {
        tags: ['Achievements'],
        summary: 'Lấy danh sách thành tích và huy hiệu',
        responses: {
          '200': {
            description: 'Danh sách thành tích'
          }
        }
      }
    },
    '/api/achievements/{achievementId}/unlock': {
      post: {
        tags: ['Achievements'],
        summary: 'Mở khóa một thành tích cho người dùng',
        parameters: [
          {
            name: 'achievementId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            example: 'first-solve'
          }
        ],
        responses: {
          '200': {
            description: 'Mở khóa thành tích thành công'
          }
        },
        security: [{ bearerAuth: [] }]
      }
    },
    '/api/practice/sessions': {
      get: {
        tags: ['Practice'],
        summary: 'Lấy lịch sử các phiên luyện tập',
        responses: {
          '200': {
            description: 'Lịch sử luyện tập'
          }
        },
        security: [{ bearerAuth: [] }]
      },
      post: {
        tags: ['Practice'],
        summary: 'Lưu phiên giải Rubik luyện tập mới',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PracticeSessionPayload' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Đã lưu phiên luyện tập thành công'
          }
        },
        security: [{ bearerAuth: [] }]
      }
    },
    '/api/leaderboard': {
      get: {
        tags: ['Leaderboard'],
        summary: 'Lấy bảng xếp hạng top học viên (theo XP và streak)',
        responses: {
          '200': {
            description: 'Bảng xếp hạng'
          }
        }
      }
    },
    '/api/leaderboard/rank/{userId}': {
      get: {
        tags: ['Leaderboard'],
        summary: 'Lấy thứ hạng hiện tại của một người dùng',
        parameters: [
          {
            name: 'userId',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: 'Thứ hạng người dùng'
          }
        }
      }
    }
  }
};
