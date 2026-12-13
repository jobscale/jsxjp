import * as cdk from 'aws-cdk-lib/core';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigwv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as logs from 'aws-cdk-lib/aws-logs';
import { createLogger } from '@jobscale/create-logger';
import path from 'path';
import fs from 'fs';

const logger = createLogger();

export const route = (stack, { httpApi, integrationArn, sourceArn }) => {
  const { envName } = stack.context;
  const command = fs.readFileSync(path.join(import.meta.dirname, 'bundling-before.sh'), 'utf-8');
  logger.verbose('Bundling', { command });
  const container = new lambda.Function(stack, 'ProxyFunction', {
    functionName: `${stack.stackName}-proxy`,
    runtime: lambda.Runtime.NODEJS_LATEST,
    logGroup: new logs.LogGroup(stack, 'ProxyFunctionLogGroup', {
      logGroupName: `/aws/lambda/${stack.stackName}-proxy`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      retention: logs.RetentionDays.SIX_MONTHS,
      logGroupClass: logs.LogGroupClass.INFREQUENT_ACCESS,
    }),
    loggingFormat: lambda.LoggingFormat.JSON,
    systemLogLevelV2: lambda.SystemLogLevel.WARN,
    applicationLogLevelV2: lambda.ApplicationLogLevel.WARN,
    code: lambda.Code.fromAsset(path.join(process.cwd(), 'lib/functions/proxy'), {
      bundling: {
        image: lambda.Runtime.NODEJS_LATEST.bundlingImage,
        command: ['bash', '-c', command],
      },
    }),
    handler: 'index.handler',
    timeout: cdk.Duration.seconds(8),
    memorySize: 200,
    environment: {
      ENV: ['stg', 'prod'].includes(envName) ? 'dev' : envName,
      LOG_LEVEL: 'debug',
    },
  });

  container.addPermission('HttpApiInvokePermission', {
    principal: new iam.ServicePrincipal('apigateway.amazonaws.com'),
    action: 'lambda:InvokeFunction',
    sourceArn,
  });

  const integration = new apigwv2.CfnIntegration(stack, 'ProxyIntegration', {
    apiId: httpApi.ref,
    integrationType: 'AWS_PROXY',
    integrationUri: cdk.Fn.sub(integrationArn, {
      LambdaArn: container.functionArn,
    }),
    payloadFormatVersion: '2.0',
    integrationMethod: 'POST',
  });

  new apigwv2.CfnRoute(stack, 'ProxyRoute', {
    apiId: httpApi.ref,
    routeKey: 'ANY /{proxy+}',
    target: cdk.Fn.join('', ['integrations/', integration.ref]),
  });
};
