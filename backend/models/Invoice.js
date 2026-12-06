import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema(
  {
    id: { type: String, default: '' },
    title: { type: String, default: '', maxlength: 300 },
    description: { type: String, default: '', maxlength: 2000 },
    quantity: { type: Number, default: 1 },
    rate: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, sparse: true },
    invoiceNumber: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    issueDate: { type: String, default: '' },
    dueDate: { type: String, default: '' },
    currency: { type: String, default: 'EUR', maxlength: 16 },
    currencySymbol: { type: String, default: '€', maxlength: 8 },
    clientName: { type: String, default: '', maxlength: 240 },
    passportNumber: { type: String, default: '', maxlength: 80 },
    clientEmail: { type: String, default: '', maxlength: 200 },
    clientPhone: { type: String, default: '', maxlength: 60 },
    clientAddress: { type: String, default: '', maxlength: 500 },
    destination: { type: String, default: '', maxlength: 200 },
    referenceCode: { type: String, default: '', maxlength: 120 },
    items: { type: [invoiceItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, default: 'Bank Wire Transfer', maxlength: 120 },
    paymentStatus: { type: String, default: 'PAID', maxlength: 40 },
    commercialRegistry: { type: String, default: '', maxlength: 80 },
    notes: { type: String, default: '', maxlength: 2000 },
    showStamp: { type: Boolean, default: true },
    created_at: { type: String },
    updated_at: { type: String },
  },
  {
    strict: true,
    timestamps: true,
    collection: 'invoices',
  }
);

invoiceSchema.index({ created_at: -1 });
invoiceSchema.index({ clientName: 1 });

export default mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);
