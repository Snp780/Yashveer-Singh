
"use server";

import { db } from "./db";
import { user, admin, session, logout } from "./auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const email = z.string().email();

// CUSTOMER LOGIN AND REGISTRATION
export async function authAction(form: FormData) {
  try {
    const e = email.parse(form.get("email")).toLowerCase();
    const pass = z.string().min(12).max(72).parse(form.get("password"));

    let u = await db.user.findUnique({ where: { email: e } });

    if (form.get("mode") === "register") {
      if (u) throw Error("Account already exists");

      u = await db.user.create({
        data: {
          email: e,
          name: z.string().min(2).max(100).parse(form.get("name")),
          password: await bcrypt.hash(pass, 12),
        },
      });
    } else if (!u || !(await bcrypt.compare(pass, u.password))) {
      throw Error("Invalid login");
    }

    await session(u.id);
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Unable to sign in or register. Check your details (password: 12-72 characters).",
    };
  }
}

// ADMIN LOGIN
export async function adminLoginAction(form: FormData) {
  try {
    const e = email.parse(form.get("email")).toLowerCase();
    const pass = z.string().min(12).max(72).parse(form.get("password"));

    const u = await db.user.findUnique({
      where: { email: e },
    });

    if (!u || u.role !== "ADMIN") {
      throw Error("Invalid admin login");
    }

    if (!(await bcrypt.compare(pass, u.password))) {
      throw Error("Invalid admin login");
    }

    await session(u.id);
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Invalid admin email or password.",
    };
  }
}

// LOGOUT
export async function signOut() {
  await logout();
  return { ok: true };
}

// ENQUIRY
export async function enquiry(form: FormData) {
  try {
    const d = z.object({
      name: z.string().min(2).max(100),
      phone: z.string().min(7).max(20),
      email,
      subject: z.string().min(2).max(150),
      message: z.string().min(5).max(5000),
    }).parse(Object.fromEntries(form));

    await db.enquiry.create({ data: d });
    return { ok: true };
  } catch {
    return { ok: false, error: "Please check your details and try again." };
  }
}

// CUSTOMER PROFILE UPDATE
export async function accountUpdate(data: {
  name: string;
  addresses: string[];
  wishlist: string[];
}) {
  try {
    const u = await user();
    if (!u) throw Error();

    await db.user.update({
      where: { id: u.id },
      data: {
        name: z.string().min(2).max(100).parse(data.name),
        addresses: z.array(z.string().max(500)).max(20).parse(data.addresses),
        wishlist: z.array(z.string().max(100)).max(100).parse(data.wishlist),
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save profile" };
  }
}

// ADMIN ACTIONS
export async function adminAction(
  kind: string,
  data: Record<string, unknown>
) {
  try {
    await admin();

    if (kind === "product") {
      const d = z.object({
        id: z.string().optional(),
        name: z.string().min(2),
        slug: z.string().regex(/^[a-z0-9-]+$/),
        categoryId: z.string(),
        description: z.string(),
        price: z.coerce.number().int().nonnegative(),
        stock: z.coerce.number().int().nonnegative(),
        images: z.array(z.string().url()),
        demo: z.boolean(),
        featured: z.boolean(),
      }).parse(data);

      const { id, ...rest } = d;

      if (id) {
        await db.product.update({ where: { id }, data: rest });
      } else {
        await db.product.create({ data: rest });
      }
    } else if (kind === "deleteProduct") {
      await db.product.delete({
        where: { id: String(data.id) },
      });
    } else if (kind === "category") {
      await db.category.upsert({
        where: { name: String(data.name) },
        update: {},
        create: { name: String(data.name) },
      });
    } else if (kind === "deleteCategory") {
      await db.category.delete({
        where: { id: String(data.id) },
      });
    } else if (kind === "setting") {
      await db.setting.upsert({
        where: { key: String(data.key) },
        update: {
          value: JSON.parse(JSON.stringify(data.value)),
        },
        create: {
          key: String(data.key),
          value: JSON.parse(JSON.stringify(data.value)),
        },
      });
    } else if (kind === "review") {
      await db.review.update({
        where: { id: String(data.id) },
        data: { approved: data.approved === true },
      });
    } else {
      throw Error("Invalid admin action");
    }

    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Update failed. Check the data and permissions.",
    };
  }
}
