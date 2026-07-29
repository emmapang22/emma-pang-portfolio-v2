import connectDB from "@/app/lib/mongodb";
import { updateProjectSchema } from "@/app/lib/validations/project";
import { Project } from "@/app/types/Project";
import { apiError } from "../../../lib/api/response";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params;

  try {
    await connectDB();
    const project = await Project.findOne({ slug });

    if (!project) {
      return apiError("Project not found", 404);
    }

    return Response.json(project);
  } catch (error) {
    return apiError("Failed to fetch project", 500, error);
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { slug } = await params;
  const body = await request.json();

  if (!body) {
    return apiError("Invalid JSON body", 400);
  }

  const result = updateProjectSchema.safeParse(body);

  if (!result.success) {
    return apiError("Validation failed", 400, result.error);
  }

  if (Object.keys(result.data).length === 0) {
    return apiError("No fields provided to update", 400);
  }

  try {
    await connectDB();

    const project = await Project.findOneAndUpdate(
      { slug },
      { $set: result.data },
      { returnDocument: "after", runValidators: true },
    );

    if (!project) {
      return apiError("Project not found", 404);
    }

    return Response.json(project);
  } catch (error) {
    return apiError("Failed to update project", 500, error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { slug } = await params;

  try {
    await connectDB();

    const project = await Project.findOneAndDelete({ slug });

    if (!project) {
      return apiError("Project not found", 404);
    }

    return Response.json({ message: "Project deleted", project });
  } catch (error) {
    return apiError("Failed to delete project", 500, error);
  }
}
