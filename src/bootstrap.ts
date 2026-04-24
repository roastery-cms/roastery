import { barista } from "@roastery/barista";
import { UnknownException } from "@roastery/terroir/exceptions";
import { cache } from "@roastery-adapters/cache";
import { CacheEnvDependenciesDTO } from "@roastery-adapters/cache/dtos";
import { modelsAdapter as _modelsAdapter } from "@roastery-adapters/models/plugins";
import { postAdapter as baristaPostAdapter } from "@roastery-adapters/post/plugins";
import { baristaApiDocs } from "@roastery-capsules/api-docs";
import { baristaErrorHandler } from "@roastery-capsules/api-error-handler";
import { baristaResponseMapper } from "@roastery-capsules/api-response-mapper";
import { AuthEnvDependenciesDTO } from "@roastery-capsules/auth/dtos";
import { GetAccessController } from "@roastery-capsules/auth/plugins/controllers";
import BaristaAuthTags from "@roastery-capsules/auth/plugins/tags";
import { baristaEnv } from "@roastery-capsules/env";
import type {
	IModelsRepository,
	IModelsTypeRepository as IModelsTypeRepositoryForModels,
} from "@roastery-capsules/models.models/domain/types/repositories";
import { ModelsDependenciesDTO } from "@roastery-capsules/models.models/infra/dependencies";
import {
	makeModelsRepository,
	makeModelsTypeRepository as makeModelsTypeRepositoryForModels,
} from "@roastery-capsules/models.models/infra/factories/repositories";
import { ModelsRepositoryPlugin } from "@roastery-capsules/models.models/presentation/plugins";
import { ModelsRoutes } from "@roastery-capsules/models.models/presentation/routes";
import { ModelsTags } from "@roastery-capsules/models.models/presentation/tags";
import type { IModelsTypeRepository } from "@roastery-capsules/models.models-type/domain/types/repositories";
import { ModelsTypeDependenciesDTO } from "@roastery-capsules/models.models-type/infra/dependencies";
import { makeModelsTypeRepository } from "@roastery-capsules/models.models-type/infra/factories/repositories";
import { ModelsTypeRepositoryPlugin } from "@roastery-capsules/models.models-type/presentation/plugins";
import { ModelsTypeRoutes } from "@roastery-capsules/models.models-type/presentation/routes";
import { ModelsTypeTags } from "@roastery-capsules/models.models-type/presentation/tags";
import type {
	IPostRepository,
	IPostTagRepository as IPostTagRepositoryForPost,
	IPostTypeRepository as IPostTypeRepositoryForPost,
} from "@roastery-capsules/post.post/domain/types/repositories";
import { PostDependenciesDTO } from "@roastery-capsules/post.post/infra/dependencies";
import {
	makePostRepository,
	makePostTagRepository as makePostTagRepositoryForPost,
	makePostTypeRepository as makePostTypeRepositoryForPost,
} from "@roastery-capsules/post.post/infra/factories/repositories";
import { PostRepositoryPlugin } from "@roastery-capsules/post.post/presentation/plugins";
import { PostRoutes } from "@roastery-capsules/post.post/presentation/routes";
import PostTags from "@roastery-capsules/post.post/presentation/tags";
import type {
	IPostContentRepository,
	IPostRepository as IPostRepositoryForPostContent,
} from "@roastery-capsules/post.post-content/domain/types/repositories";
import { PostContentDependenciesDTO } from "@roastery-capsules/post.post-content/infra/dependencies";
import {
	makePostContentRepository,
	makePostRepository as makePostRepositoryForPostContent,
} from "@roastery-capsules/post.post-content/infra/factories/repositories";
import { PostContentRepositoryPlugin } from "@roastery-capsules/post.post-content/presentation/plugins";
import { PostContentRoutes } from "@roastery-capsules/post.post-content/presentation/routes";
import { PostContentTags } from "@roastery-capsules/post.post-content/presentation/tags";
import type { IPostTagRepository } from "@roastery-capsules/post.post-tag/domain/types";
import { PostTagDependenciesDTO } from "@roastery-capsules/post.post-tag/infra/dependencies";
import { makePostTagRepository } from "@roastery-capsules/post.post-tag/infra/factories/repositories";
import { PostTagRepositoryPlugin } from "@roastery-capsules/post.post-tag/presentation/plugins";
import { PostTagRoutes } from "@roastery-capsules/post.post-tag/presentation/routes";
import PostTagTags from "@roastery-capsules/post.post-tag/presentation/tags";
import type { IPostTypeRepository } from "@roastery-capsules/post.post-type/domain/types";
import { PostTypeDependenciesDTO } from "@roastery-capsules/post.post-type/infra/dependencies";
import { makePostTypeRepository } from "@roastery-capsules/post.post-type/infra/factories/repositories";
import { PostTypeRepositoryPlugin } from "@roastery-capsules/post.post-type/presentation/plugins";
import { PostTypeRoutes } from "@roastery-capsules/post.post-type/presentation/routes";
import PostTypeTags from "@roastery-capsules/post.post-type/presentation/tags";

export async function bootstrap(open: boolean = false) {
	const app = barista({ name: "@roastery" })
		.use(
			baristaEnv(
				CacheEnvDependenciesDTO,
				AuthEnvDependenciesDTO,
				ModelsDependenciesDTO,
				ModelsTypeDependenciesDTO,
				PostDependenciesDTO,
				PostContentDependenciesDTO,
				PostTagDependenciesDTO,
				PostTypeDependenciesDTO,
			),
		)
		.use(baristaErrorHandler)
		.use(baristaResponseMapper)
		.use((app) => {
			const { CACHE_PROVIDER, REDIS_URL } = app.decorator.env;

			return app.use(cache({ CACHE_PROVIDER, REDIS_URL }));
		});

	const { env } = app.decorator;
	const {
		AUTH_EMAIL,
		AUTH_PASSWORD,
		CACHE_PROVIDER,
		DATABASE_PROVIDER,
		DATABASE_URL,
		JWT_SECRET,
		MODELS_TYPE_BASE_URL,
		NODE_ENV,
		PORT,
		REDIS_URL,
		POST_BASE_URL,
		POST_TAG_BASE_URL,
		POST_TYPE_BASE_URL,
	} = env;

	const modelsTypeRepositoryForModels: IModelsTypeRepositoryForModels =
		makeModelsTypeRepositoryForModels({
			baseUrl: MODELS_TYPE_BASE_URL ?? `http://localhost:${PORT}`,
			target: MODELS_TYPE_BASE_URL ? "API" : "MEMORY",
		});

	const postTagRepositoryForPost: IPostTagRepositoryForPost =
		makePostTagRepositoryForPost({
			baseUrl: POST_TAG_BASE_URL ?? `http://localhost:${PORT}`,
			target: POST_TAG_BASE_URL ? "API" : "MEMORY",
		});

	const postTypeRepositoryForPost: IPostTypeRepositoryForPost =
		makePostTypeRepositoryForPost({
			baseUrl: POST_TYPE_BASE_URL ?? `http://localhost:${PORT}`,
			target: POST_TYPE_BASE_URL ? "API" : "MEMORY",
		});

	const postRepositoryForPostContent: IPostRepositoryForPostContent =
		makePostRepositoryForPostContent({
			baseUrl: POST_BASE_URL ?? `http://localhost:${PORT}`,
			target: POST_BASE_URL ? "API" : "MEMORY",
		});

	let modelsRepository: IModelsRepository;
	let modelsTypeRepository: IModelsTypeRepository = {} as never;
	let postRepository: IPostRepository;
	let postContentRepository: IPostContentRepository;
	let postTagRepository: IPostTagRepository;
	let postTypeRepository: IPostTypeRepository;

	if (DATABASE_URL && DATABASE_PROVIDER === "PRISMA") {
		const modelsAdapter = await _modelsAdapter(DATABASE_URL);
		const postAdapter = await baristaPostAdapter(DATABASE_URL);

		app
			.use(modelsAdapter)
			.use(postAdapter)
			.use((app) => {
				const { modelsPrismaClient, postPrismaClient, cache } = app.decorator;

				modelsRepository = makeModelsRepository({
					cache,
					prismaClient: modelsPrismaClient,
					target: DATABASE_PROVIDER,
				});

				modelsTypeRepository = makeModelsTypeRepository({
					cache,
					prismaClient: modelsPrismaClient,
					target: DATABASE_PROVIDER,
				});

				postRepository = makePostRepository({
					cache,
					prismaClient: postPrismaClient,
					target: DATABASE_PROVIDER,
				});

				postContentRepository = makePostContentRepository({
					cache,
					prismaClient: postPrismaClient,
					target: DATABASE_PROVIDER,
				});

				postTagRepository = makePostTagRepository({
					cache,
					prismaClient: postPrismaClient,
					target: DATABASE_PROVIDER,
				});

				postTypeRepository = makePostTypeRepository({
					cache,
					prismaClient: postPrismaClient,
					target: DATABASE_PROVIDER,
				});

				return app
					.use(
						ModelsRepositoryPlugin(
							modelsRepository,
							modelsTypeRepositoryForModels,
						),
					)
					.use(ModelsTypeRepositoryPlugin(modelsTypeRepository))
					.use(
						PostRepositoryPlugin(
							postRepository,
							postTagRepositoryForPost,
							postTypeRepositoryForPost,
						),
					)
					.use(
						PostContentRepositoryPlugin(
							postContentRepository,
							postRepositoryForPostContent,
						),
					)
					.use(PostTagRepositoryPlugin(postTagRepository))
					.use(PostTypeRepositoryPlugin(postTypeRepository));
			});
	} else {
		app.use((app) => {
			const { cache } = app.decorator;

			modelsRepository = makeModelsRepository({
				cache,
				target: "MEMORY",
			});

			modelsTypeRepository = makeModelsTypeRepository({
				cache,
				target: "MEMORY",
			});

			postRepository = makePostRepository({
				cache,
				target: "MEMORY",
			});

			postContentRepository = makePostContentRepository({
				cache,
				target: "MEMORY",
			});

			postTagRepository = makePostTagRepository({
				cache,
				target: "MEMORY",
			});

			postTypeRepository = makePostTypeRepository({
				cache,
				target: "MEMORY",
			});

			return app
				.use(
					ModelsRepositoryPlugin(
						modelsRepository,
						modelsTypeRepositoryForModels,
					),
				)
				.use(ModelsTypeRepositoryPlugin(modelsTypeRepository))
				.use(
					PostRepositoryPlugin(
						postRepository,
						postTagRepositoryForPost,
						postTypeRepositoryForPost,
					),
				)
				.use(
					PostContentRepositoryPlugin(
						postContentRepository,
						postRepositoryForPostContent,
					),
				)
				.use(PostTagRepositoryPlugin(postTagRepository))
				.use(PostTypeRepositoryPlugin(postTypeRepository));
		});
	}

	if (!modelsRepository!) throw new UnknownException();
	if (!postRepository!) throw new UnknownException();
	if (!postContentRepository!) throw new UnknownException();
	if (!postTagRepository!) throw new UnknownException();
	if (!postTypeRepository!) throw new UnknownException();

	return app
		.use(
			GetAccessController({
				AUTH_EMAIL,
				AUTH_PASSWORD,
				CACHE_PROVIDER,
				JWT_SECRET,
				REDIS_URL,
			}),
		)
		.use((app) =>
			app
				.use(
					ModelsTypeRoutes({
						cacheProvider: CACHE_PROVIDER,
						jwtSecret: JWT_SECRET,
						modelsTypeRepository,
						redisUrl: REDIS_URL,
					}),
				)
				.use(
					ModelsRoutes({
						cacheProvider: CACHE_PROVIDER,
						jwtSecret: JWT_SECRET,
						modelsRepository,
						modelsTypeRepository: modelsTypeRepositoryForModels,
						redisUrl: REDIS_URL,
					}),
				)
				.use(
					PostTagRoutes({
						cacheProvider: CACHE_PROVIDER,
						jwtSecret: JWT_SECRET,
						repository: postTagRepository,
						redisUrl: REDIS_URL,
					}),
				)
				.use(
					PostTypeRoutes({
						cacheProvider: CACHE_PROVIDER,
						jwtSecret: JWT_SECRET,
						repository: postTypeRepository,
						redisUrl: REDIS_URL,
					}),
				)
				.use(
					PostRoutes({
						cacheProvider: CACHE_PROVIDER,
						jwtSecret: JWT_SECRET,
						postRepository,
						postTagRepository: postTagRepositoryForPost,
						postTypeRepository: postTypeRepositoryForPost,
						redisUrl: REDIS_URL,
					}),
				)
				.use(
					PostContentRoutes({
						cacheProvider: CACHE_PROVIDER,
						jwtSecret: JWT_SECRET,
						postContentRepository,
						postRepository: postRepositoryForPostContent,
						redisUrl: REDIS_URL,
					}),
				),
		)
		.use(
			baristaApiDocs(NODE_ENV === "DEVELOPMENT", `http://localhost:${PORT}`, {
				info: {
					title: "Roastery",
					version: "1.0",
					contact: {
						email: "alanreisanjo@gmail.com",
						name: "Alan Reis",
						url: "https://hoyasumii.dev",
					},
					description:
						"A RESTful API for managing Models entries and their associated ModelsType definitions within the Roastery CMS platform. This microservice exposes both the ModelsType catalog (schemas for models payloads) and the Models entries that conform to each type.",
				},
				tags: [
					BaristaAuthTags,
					ModelsTypeTags,
					ModelsTags,
					PostTypeTags,
					PostTagTags,
					PostTags,
					PostContentTags,
				],
			}),
		)
		.use((app) => {
			if (open) {
				app.listen(app.decorator.env.PORT, () => {
					console.log(
						`☕️ Server is running at: http://localhost:${app.decorator.env.PORT}`,
					);
				});
			}

			return app;
		});
}
