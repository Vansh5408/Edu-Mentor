const mongoose = require('mongoose');

const schema = new mongoose.Schema({ name: String });
schema.pre('save', function(...args) {
  console.log('pre save args:', args.map(a => typeof a));
});
schema.pre('insertMany', function(...args) {
  console.log('pre insertMany args:', args.map(a => typeof a));
});
const Test = mongoose.model('Test', schema);

async function run() {
  const doc = new Test({ name: 'test' });
  await doc.save();
  await Test.insertMany([{ name: 'test2' }]);
}
run().then(() => console.log('done')).catch(e => console.error(e));
