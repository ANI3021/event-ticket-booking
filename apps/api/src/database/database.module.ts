import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { connect, type DatabaseConnection } from './database.js';

export const CONNECTION = Symbol('CONNECTION');
export const DATABASE = Symbol('DATABASE');

@Global()
@Module({
  providers: [
    { provide: CONNECTION, useFactory: () => connect() },
    { provide: DATABASE, inject: [CONNECTION], useFactory: (connection: DatabaseConnection) => connection.db },
  ],
  exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(CONNECTION) private readonly connection: DatabaseConnection) {}

  onApplicationShutdown() {
    return this.connection.close();
  }
}
