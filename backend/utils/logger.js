/**
 * Simple logger utility
 */

const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
};

const getTimestamp = () => {
    return new Date().toISOString();
};

const info = (message, data = null) => {
    console.log(
        `${colors.blue}[INFO]${colors.reset} ${colors.dim}${getTimestamp()}${colors.reset} - ${message}`,
        data ? data : ''
    );
};

const success = (message, data = null) => {
    console.log(
        `${colors.green}[SUCCESS]${colors.reset} ${colors.dim}${getTimestamp()}${colors.reset} - ${message}`,
        data ? data : ''
    );
};

const error = (message, data = null) => {
    console.error(
        `${colors.red}[ERROR]${colors.reset} ${colors.dim}${getTimestamp()}${colors.reset} - ${message}`,
        data ? data : ''
    );
};

const warning = (message, data = null) => {
    console.warn(
        `${colors.yellow}[WARNING]${colors.reset} ${colors.dim}${getTimestamp()}${colors.reset} - ${message}`,
        data ? data : ''
    );
};

const debug = (message, data = null) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(
            `${colors.magenta}[DEBUG]${colors.reset} ${colors.dim}${getTimestamp()}${colors.reset} - ${message}`,
            data ? data : ''
        );
    }
};

module.exports = {
    info,
    success,
    error,
    warning,
    debug
};

