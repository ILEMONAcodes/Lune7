import { createHttpServices } from "./http";
import { mockServices } from "./mock";
import type { Lune7Services } from "./types";

/** One switch: set NEXT_PUBLIC_API_URL to talk to the real backend;
 *  leave it unset for the fully-working mock frontend (team preview). */
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export const services: Lune7Services = apiUrl ? createHttpServices(apiUrl) : mockServices;
export const IS_MOCK = !apiUrl;
export { ServiceError } from "./types";
export type { Lune7Services, Quote } from "./types";
