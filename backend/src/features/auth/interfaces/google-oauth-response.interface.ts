import type { Response } from "express";
import type { GoogleOAuthStateDto } from "../dto/google-oauth-state.dto";

interface IGoogleOAuthLocals {
  oauthState?: GoogleOAuthStateDto;
}

export type TGoogleOAuthResponse = Response<unknown, IGoogleOAuthLocals>;
