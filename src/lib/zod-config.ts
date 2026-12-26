import { z } from "zod";

// The site's Content Security Policy forbids eval, which Zod would otherwise use to compile schemas.
z.config({ jitless: true });
