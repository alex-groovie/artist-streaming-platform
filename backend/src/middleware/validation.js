const Joi = require('joi');

// Validation schemas
const schemas = {
  signup: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.pattern.base': 'Password must contain uppercase, lowercase, and numbers',
        'any.required': 'Password is required'
      }),
    name: Joi.string()
      .min(2)
      .max(100)
      .required()
      .messages({
        'string.min': 'Name must be at least 2 characters',
        'string.max': 'Name must be less than 100 characters',
        'any.required': 'Name is required'
      }),
    userType: Joi.string()
      .valid('artist', 'fan')
      .required()
      .messages({
        'any.only': 'User type must be either "artist" or "fan"',
        'any.required': 'User type is required'
      })
  }),

  login: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  }),

  createEvent: Joi.object({
    title: Joi.string()
      .min(3)
      .max(200)
      .required()
      .messages({
        'string.min': 'Event title must be at least 3 characters',
        'string.max': 'Event title must be less than 200 characters',
        'any.required': 'Event title is required'
      }),
    description: Joi.string()
      .max(2000)
      .allow('')
      .messages({
        'string.max': 'Description must be less than 2000 characters'
      }),
    event_datetime: Joi.date()
      .min('now')
      .required()
      .messages({
        'date.min': 'Event date must be in the future',
        'any.required': 'Event date and time is required'
      }),
    duration_minutes: Joi.number()
      .integer()
      .min(15)
      .max(480)
      .required()
      .messages({
        'number.min': 'Event duration must be at least 15 minutes',
        'number.max': 'Event duration must be at most 480 minutes (8 hours)',
        'any.required': 'Event duration is required'
      }),
    ticket_price: Joi.number()
      .min(0)
      .max(10000)
      .required()
      .messages({
        'number.min': 'Ticket price cannot be negative',
        'number.max': 'Ticket price cannot exceed $10,000',
        'any.required': 'Ticket price is required'
      }),
    cover_image_url: Joi.string()
      .uri()
      .allow('')
      .messages({
        'string.uri': 'Cover image URL must be a valid URL'
      })
  }),

  updateProfile: Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .messages({
        'string.min': 'Name must be at least 2 characters',
        'string.max': 'Name must be less than 100 characters'
      }),
    bio: Joi.string()
      .max(500)
      .allow('')
      .messages({
        'string.max': 'Bio must be less than 500 characters'
      }),
    profile_image_url: Joi.string()
      .uri()
      .allow('')
      .messages({
        'string.uri': 'Profile image URL must be a valid URL'
      })
  })
};

// Middleware factory to validate request body
const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];

    if (!schema) {
      return res.status(500).json({ error: 'Validation schema not found' });
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const messages = error.details.map(detail => detail.message);
      return res.status(400).json({
        error: 'Validation failed',
        details: messages
      });
    }

    // Attach validated data to request
    req.validatedData = value;
    next();
  };
};

module.exports = { validate };
