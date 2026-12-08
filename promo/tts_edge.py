import sys,certifi
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts.communicate as c, ssl
c.SSL_CTX=ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
from edge_tts.cli import main
sys.exit(main())
