import { retiredEnquiryResponse } from '../../../domain/request-security.mjs';

// Public briefs and uploads have been retired. Do not parse or retain the body.
export async function POST() {
  return retiredEnquiryResponse();
}
