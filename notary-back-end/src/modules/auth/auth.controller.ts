import { RoleType } from '@common/constants/user.constant';
import { OkResponse } from '@common/dto/OkResponse';
import { TimeMillisecondFormat } from '@common/enums';
import { getCurrentUser } from '@common/utils/request-context';
import { CustomValidationPipeRestApi } from '@common/validationPipe';
import { IAuthToken } from '@interfaces/IAuthToken';
import { IEmailUserAuth } from '@interfaces/IUser';
import FileEntity from '@modules/file/file.entity';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
  UseInterceptors,
  UsePipes,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import omit from 'lodash/omit';

import { URLConstant, UserConstant } from '../../common/constants';
import { Roles } from '../../decorators/roles.decorator';
import { AuthGuard } from '../../guards/auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { AuthUserInterceptor } from '../../interceptors/auth-user-interceptor.service';
import TokenService from '../token/token.service';
import { UserDto } from '../user/dto/UserDto';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/ChangePasswordDto';
import { LoginPayloadDto } from './dto/LoginPayloadDto';
import { RefreshTokenPayload } from './dto/RefreshTokenDto';
import { TokenPayloadDto } from './dto/TokenPayloadDto';
import { UserInviteDto } from './dto/UserInviteDto';
import { UserLoginDto } from './dto/UserLoginDto';
import { UserRegisterDto } from './dto/UserRegisterDto';
import { UserValidateDto } from './dto/UserValidateDto';

@Controller('auth')
@ApiTags('auth')
@UsePipes(CustomValidationPipeRestApi) // Apply custom pipe to the entire controller
export class AuthController {
  constructor(
    public readonly userService: UserService,
    public readonly tokenService: TokenService,
    public readonly authService: AuthService,
  ) {}

  // TODO: refactor to graphql, change to basic auth guard, password should not be sent in body
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: LoginPayloadDto,
    description: 'User info with access token',
  })
  async userLogin(
    @Body() userLoginDto: UserLoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginPayloadDto> {
    const userEntity = await this.authService.validateUser(userLoginDto);
    userEntity.avatar = userEntity.avatar as FileEntity;

    const token = await this.authService.createToken(userEntity);
    const { refreshToken } = token;
    response.cookie('refreshToken', refreshToken, {
      maxAge: TimeMillisecondFormat.Day * 30, // after 30 days (milliseconds)
      httpOnly: true,
      secure: true,
    });

    return new LoginPayloadDto(userEntity as any, token);
  }

  @Post('reset')
  @ApiOkResponse()
  @ApiConsumes('multipart/form-data')
  async reset(@Body() userInviteDto: UserInviteDto): Promise<IEmailUserAuth> {
    return this.authService.sendConfirmationEmail(userInviteDto, URLConstant.AUTH.RESET);
  }

  @Post('invite')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserConstant.RoleType.ADMIN, UserConstant.RoleType.CLIENT, UserConstant.RoleType.SIGNATORY)
  @ApiBearerAuth()
  @ApiOkResponse()
  @ApiConsumes('multipart/form-data')
  async invite(@Body() userInviteDto: UserInviteDto): Promise<IEmailUserAuth> {
    const admin = getCurrentUser();
    try {
      if (admin?.role !== RoleType.ADMIN && admin?.role !== RoleType.CLIENT && admin?.role !== RoleType.SIGNATORY) {
        throw new Error('Permission denied');
      }
      if ((await this.userService.findOne({ email: userInviteDto.email }))?.email === userInviteDto.email) {
        throw new Error(`Email ${userInviteDto.email} is already in use`);
      }
      const resPay = await this.authService.sendConfirmationEmail(userInviteDto, URLConstant.AUTH.SIGNUP, admin);
      return resPay;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message || err);
    }
  }

  @Post('reinvite')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserConstant.RoleType.ADMIN, UserConstant.RoleType.CLIENT)
  @ApiBearerAuth()
  @ApiOkResponse()
  @ApiConsumes('multipart/form-data')
  async reinvite(@Body() userInviteDto: UserInviteDto): Promise<IEmailUserAuth> {
    try {
      const admin = getCurrentUser();
      if (admin?.role !== RoleType.ADMIN && admin?.role !== RoleType.CLIENT) {
        throw new Error('Permission denied');
      }
      const resPay = await this.authService.sendConfirmationEmail(userInviteDto, URLConstant.AUTH.SIGNUP, admin);
      return resPay;
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err.message || err);
    }
  }

  @Post('verify')
  @ApiOkResponse()
  @ApiConsumes('multipart/form-data')
  async verify(
    @Body() userValidateDto: UserValidateDto,
  ): Promise<{ message: string; email: string; firstName: string; lastName: string }> {
    const { token } = userValidateDto;
    const user = await this.authService.verifySignupToken(token);
    return { message: 'success', email: user.email, firstName: user.firstName!, lastName: user.lastName! };
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @UseInterceptors(AuthUserInterceptor)
  @ApiBearerAuth()
  @ApiOkResponse({ type: UserDto, description: 'current user info' })
  getMe() {
    const user = getCurrentUser();
    return omit(user, ['password']);
  }

  /* TODO: 
    - Refactor to graphql mutation, custom guard for verifying expired access token
    - Set refresh token to cookie or pass it in body based on your frontend implementation
    - Use different secret key for access and refresh tokens, not to use type in body for validation
   */
  @Post('refresh-token')
  @ApiOkResponse()
  async getAccessToken(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: RefreshTokenPayload,
    @Headers('Authorization') authHeader: string,
  ): Promise<TokenPayloadDto> {
    const { refreshToken: cookieRefreshToken } = request.cookies;
    const refreshToken = body.refreshToken ?? cookieRefreshToken;

    if (!refreshToken || !authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('refresh token & access token are required!');
    }

    try {
      const accessToken = authHeader.slice(7); // Remove 'Bearer ' prefix
      await this.authService.jwtService.verifyAsync<IAuthToken>(accessToken, { ignoreExpiration: true });
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }

    const newTokens = await this.authService.refreshToken(refreshToken);

    if (cookieRefreshToken) {
      response.cookie('refreshToken', newTokens.refreshToken, {
        maxAge: TimeMillisecondFormat.Day * 30, // after 30 days (milliseconds)
        httpOnly: true,
        secure: true,
      });
      return new TokenPayloadDto({
        expiresIn: newTokens.expiresIn,
        accessToken: newTokens.accessToken,
      });
    }
    return newTokens;
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: String,
    description: 'Change password',
  })
  async changePassword(@Body() changePasswordDto: ChangePasswordDto): Promise<string> {
    const userEntity = await this.authService.validateUser(changePasswordDto);
    await this.authService.changePassword(userEntity, changePasswordDto.newPassword);
    return 'SUCCESS';
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: String,
    description: 'Logout',
  })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('refreshToken');
    return;
  }

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: OkResponse, description: 'Successfully Registered' })
  async signUp(@Body() payload: UserRegisterDto): Promise<OkResponse> {
    return this.authService.signup(payload);
  }
}
