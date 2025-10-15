import { defineBackend } from "@aws-amplify/backend";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { ragQueryHandler } from "./functions/ragQuery/resource";
// import { syncKBHandler } from "./functions/syncKB/resource";

const backend = defineBackend({
  auth,
  data,
  ragQueryHandler,
  // syncKBHandler,
});

// RAG検索用Lambda関数にBedrock権限を付与
backend.ragQueryHandler.resources.lambda.addToRolePolicy(
  new PolicyStatement({
    sid: "BedrockKnowledgeBaseAccess",
    actions: [
      "bedrock:InvokeModel",
      "bedrock:Retrieve",
      "bedrock:RetrieveAndGenerate",
      "bedrock:ApplyGuardrail",
    ],
    resources: ["*"],
  })
);

// KB同期用Lambda関数にBedrock権限を付与
// backend.syncKBHandler.resources.lambda.addToRolePolicy(
//   new PolicyStatement({
//     sid: "BedrockKnowledgeBaseSyncAccess",
//     actions: [
//       "bedrock:StartIngestionJob",
//       "bedrock:GetIngestionJob",
//       "bedrock:ListIngestionJobs",
//     ],
//     resources: ["*"],
//   })
// );