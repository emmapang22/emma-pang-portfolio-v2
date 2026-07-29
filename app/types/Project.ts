import { Model, model, models, Schema } from "mongoose";
import slugify from "slugify";
import { v4 as uuidv4 } from "uuid";

const localizedStringSchema = new Schema(
  {
    eng: { type: String, required: true, trim: true, minlength: 1 },
    sv: { type: String, required: true, trim: true, minlength: 1 },
  },
  { _id: false },
);

const linkSchema = new Schema(
  {
    text: { type: String, required: true, trim: true },
    link: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

export interface ProjectType {
  projectId: string;
  slug: string;
  title: { eng: string; sv: string };
  description: { eng: string; sv: string };
  year: number;
  techStack: string[];
  links: { text: string; link: string }[];
  image: string;
  imageAlt: string;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<ProjectType>(
  {
    projectId: {
      type: String,
      required: true,
      unique: true,
      default: () => uuidv4(),
    },
    slug: { type: String, required: true, unique: true, lowercase: true },
    title: { type: localizedStringSchema, required: true },
    description: { type: localizedStringSchema, required: true },
    year: {
      type: Number,
      required: true,
      min: [1990, "Year seems too early"],
      max: [
        new Date().getFullYear() + 1,
        "Year cannot be too far in the future",
      ],
    },
    techStack: {
      type: [String],
      default: [],
      set: (arr: string[]) => arr.map((s) => s.trim()),
    },
    links: [linkSchema],
    image: { type: String, required: true, trim: true },
    imageAlt: { type: String, required: true, trim: true },
  },
  { timestamps: true, versionKey: false },
);

projectSchema.pre("validate", async function (this: any) {
  if (this.isNew && !this.slug) {
    const baseSlug = slugify(this.title.eng, { lower: true, strict: true });

    const ProjectModel = this.constructor as Model<ProjectType>;

    let candidate = baseSlug;
    let suffix = 1;

    while (await ProjectModel.exists({ slug: candidate })) {
      suffix += 1;
      candidate = `${baseSlug}-${suffix}`;
    }

    this.slug = candidate;
  }
});

export const Project: Model<ProjectType> =
  (models.Project as Model<ProjectType>) ||
  model<ProjectType>("Project", projectSchema);
