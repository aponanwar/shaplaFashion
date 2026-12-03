import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

import connectDB from '../lib/db';
import User from '../models/User';
import Category from '../models/Category';
import Product from '../models/Product';
import defaultSeedData from '../data/default-seed.json';

async function seed() {
  console.log('🌸 Starting Shapla Fashion database seeding...');

  try {
    await connectDB();
    console.log('✅ Connected to MongoDB');

    // 1. Seed Admin User
    const adminUsername = (process.env.ADMIN_USERNAME || 'admin').toLowerCase().trim();
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shaplafashion.com').toLowerCase().trim();
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Shapla Admin',
        username: adminUsername,
        email: adminEmail,
        password: adminPass,
        role: 'superadmin',
        isActive: true,
        isEmailVerified: true,
      });
      console.log(`✅ Admin created: ${adminEmail}`);
    } else {
      existingAdmin.username = adminUsername;
      existingAdmin.password = adminPass;
      existingAdmin.role = 'superadmin';
      existingAdmin.isActive = true;
      await existingAdmin.save();
      console.log(`✅ Admin updated: ${adminEmail}`);
    }

    // 2. Seed Categories with category-wise high-resolution images
    const categoryMap = new Map<string, any>();
    for (const cat of defaultSeedData.categories) {
      const doc = await Category.findOneAndUpdate(
        { slug: cat.slug },
        { ...cat, isActive: true },
        { upsert: true, new: true }
      );
      categoryMap.set(cat.slug, doc._id);
    }
    console.log(`✅ Seeded ${defaultSeedData.categories.length} categories with category-wise images`);

    // 3. Seed Products
    let count = 0;
    for (const p of defaultSeedData.products) {
      const categoryId = categoryMap.get(p.categorySlug);
      if (!categoryId) continue;

      const { categorySlug, ...rest } = p;
      await Product.findOneAndUpdate(
        { slug: p.slug },
        { ...rest, category: categoryId, isActive: true },
        { upsert: true, new: true }
      );
      count++;
    }
    console.log(`✅ Seeded ${count} high-res clothes & crafts products`);

    console.log('🎉 Shapla Fashion database successfully initialized!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

seed();
