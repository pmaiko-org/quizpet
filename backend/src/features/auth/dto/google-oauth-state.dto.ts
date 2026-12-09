import { Expose } from "class-transformer";
import { IsString, Matches, MaxLength } from "class-validator";

export class GoogleOAuthStateDto {
  @Expose()
  @IsString()
  @MaxLength(1024)
  @Matches(/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/)
  returnTo: string;
}
