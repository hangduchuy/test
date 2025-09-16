import { AbstractEntity } from '@common/abstract.entity';
import { UserEntity } from '@modules/user/user.entity';
import { ObjectType } from '@nestjs/graphql';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity({ name: 'user_favorites' })
@ObjectType('UserFavorite')
export default class UserFavoriteEntity extends AbstractEntity {
  @Column({ name: 'user_id' })
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  user: string;

  @Column({ name: 'favored_user_id' })
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  favoredUser: string;
}
