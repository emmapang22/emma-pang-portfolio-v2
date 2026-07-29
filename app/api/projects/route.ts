import connectDB from "@/app/lib/mongodb";
import { projectSchema } from "@/app/lib/validations/project";
import { Project } from "@/app/types/Project";
import { apiError } from "../../lib/api/response";

export async function GET() {
  try {
    await connectDB();
    const projects = await Project.find({}).sort({ createdAt: -1 });
    return Response.json(projects);
  } catch (error) {
    return apiError("Failed to get projects", 500, error);
  }
}

export async function POST(request: Request) {
  const body = await request.json();

  if (!body) {
    return apiError("Invalid JSON body", 400);
  }

  const result = projectSchema.safeParse(body);

  if (!result.success) {
    return apiError("Validation failed", 400, result.error);
  }

  try {
    await connectDB();
    const project = await Project.create(result.data);
    return Response.json(project, { status: 201 });
  } catch (error) {
    return apiError("Failed to create project", 500, error);
  }
}
