'use strict';

/**
 * Custom application error base class
 */
class AppError extends Error {
    constructor(message, statusCode, errorCode, details = []) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.details = details;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

class ValidationError extends AppError {
    constructor(message, details = []) {
        super(message, 400, 'VALIDATION_ERROR', details);
    }
}

class NotFoundError extends AppError {
    constructor(message) {
        super(message, 404, 'NOT_FOUND');
    }
}

class AuthenticationError extends AppError {
    constructor(message, errorCode = 'AUTHENTICATION_ERROR') {
        super(message, 401, errorCode);
    }
}

class AuthorizationError extends AppError {
    constructor(message = 'Akses ditolak. Anda tidak memiliki izin untuk melakukan tindakan ini.') {
        super(message, 403, 'INSUFFICIENT_PERMISSIONS');
    }
}

class ConflictError extends AppError {
    constructor(message) {
        super(message, 409, 'CONFLICT');
    }
}

class BadRequestError extends AppError {
    constructor(message) {
        super(message, 400, 'BAD_REQUEST');
    }
}

module.exports = {
    AppError,
    ValidationError,
    NotFoundError,
    AuthenticationError,
    AuthorizationError,
    ConflictError,
    BadRequestError,
};
