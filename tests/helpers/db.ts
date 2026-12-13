import { embedded } from "@/lib/db/client";
export const createTestDb = () => embedded();
