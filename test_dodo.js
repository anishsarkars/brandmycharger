const DodoPayments = require('dodopayments').default;
const dodo = new DodoPayments({ bearerToken: 'test' });
console.log(Object.keys(dodo.payments));
