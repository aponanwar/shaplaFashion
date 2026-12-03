// models/SeedSnapshot.ts
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISeedSnapshot extends Document {
  key: string;
  categories: Array<{
    name: string;
    slug: string;
    description?: string;
    image?: string;
    order?: number;
    isActive?: boolean;
  }>;
  products: Array<Record<string, any>>;
  updatedBy?: string;
  updatedAt: Date;
  createdAt: Date;
}

const SeedSnapshotSchema = new Schema<ISeedSnapshot>(
  {
    key: { type: String, required: true, unique: true, default: 'store-defaults' },
    categories: [{ type: Schema.Types.Mixed }],
    products: [{ type: Schema.Types.Mixed }],
    updatedBy: { type: String },
  },
  { timestamps: true }
);

const SeedSnapshot: Model<ISeedSnapshot> =
  mongoose.models.SeedSnapshot ||
  mongoose.model<ISeedSnapshot>('SeedSnapshot', SeedSnapshotSchema);

export default SeedSnapshot;
