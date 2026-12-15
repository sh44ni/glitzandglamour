"""Run synthetic provider checks on a host that already has the protected key.

The single argument is a gzip/base64-encoded synthetic payload. Only outcomes and
synthetic replies are printed; the key and customer data are never emitted.
"""
import base64
import gzip
import json
import sys
import time
import urllib.error
import urllib.request

items = json.loads(gzip.decompress(base64.b64decode(sys.argv[1])))
config = {}
with open('/etc/glitz-crm/core.env', encoding='utf-8') as source:
    for line in source:
        if '=' in line and not line.lstrip().startswith('#'):
            key, value = line.strip().split('=', 1)
            if key in ('ANTHROPIC_API_KEY', 'ANTHROPIC_MODEL'):
                config[key] = value.strip().strip('"').strip("'")
failed = False
for item in items:
    body = item['request']
    body['model'] = config.get('ANTHROPIC_MODEL', 'claude-sonnet-5-5')
    request = urllib.request.Request(
        'https://api.anthropic.com/v1/messages', data=json.dumps(body).encode(),
        headers={'x-api-key': config['ANTHROPIC_API_KEY'], 'anthropic-version': '2023-06-01', 'content-type': 'application/json'},
    )
    started = time.monotonic()
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.load(response)
        content = data.get('content', [])
        tools = [block.get('name') for block in content if block.get('type') == 'tool_use']
        text = ' '.join(block.get('text', '') for block in content if block.get('type') == 'text')
        expected = item['expected']
        passed = expected in tools if expected not in ('text', 'clarify') else bool(text) and not tools and len(text) < 500
        failed = failed or not passed
        print(json.dumps({'case': item['id'], 'passed': passed, 'tools': tools, 'elapsedMs': round((time.monotonic()-started)*1000), 'inputTokens': data.get('usage', {}).get('input_tokens'), 'outputTokens': data.get('usage', {}).get('output_tokens'), 'text': text[:400]}), flush=True)
    except urllib.error.HTTPError as error:
        failed = True
        print(json.dumps({'case': item['id'], 'passed': False, 'http': error.code}), flush=True)
    except Exception as error:
        failed = True
        print(json.dumps({'case': item['id'], 'passed': False, 'error': type(error).__name__}), flush=True)
sys.exit(1 if failed else 0)
