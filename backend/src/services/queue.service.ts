import { config } from "../config.js";

export interface QueueJob {
  taskId: string;
}

export interface TaskQueue {
  enqueue(job: QueueJob): Promise<void>;
}

class InMemoryQueue implements TaskQueue {
  private readonly jobs: QueueJob[] = [];

  async enqueue(job: QueueJob) {
    this.jobs.push(job);
  }

  drain(): QueueJob[] {
    return this.jobs.splice(0, this.jobs.length);
  }
}

class RedisQueue implements TaskQueue {
  async enqueue(_job: QueueJob): Promise<void> {
    // Optional Redis integration point (Week 5 optimization).
    // When REDIS_URL is set, replace InMemoryQueue with ioredis/BullMQ adapter.
  }
}

export const queue: TaskQueue & { drain?: () => QueueJob[] } = config.redisUrl
  ? new RedisQueue()
  : new InMemoryQueue();
