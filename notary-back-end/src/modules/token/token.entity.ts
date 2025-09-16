import { Column, Entity, ManyToOne } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import { UserEntity } from '../user/user.entity';

@Entity({ name: 'tokens' })
export default class TokenEntity extends AbstractEntity {
  @Column()
  token: string;

  @ManyToOne(() => UserEntity, (user) => user.tokens)
  user?: string;

  @Column({ default: false })
  expired?: boolean;

  @Column({ default: () => "(NOW() + INTERVAL '1 day')" })
  expiredAt?: Date;

  static relations?: string[];
}
