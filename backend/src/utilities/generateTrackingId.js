//generateTrackingId.js in utils

const crypto = require('crypto');


 

function generateTrackingId(prefix = 'arthub') {

    return `${prefix}-${crypto.randomBytes(3).toString('hex')}`;

}


 

module.exports = generateTrackingId;