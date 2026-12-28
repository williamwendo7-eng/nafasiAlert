import base64
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import serialization as s
b = lambda x: base64.urlsafe_b64encode(x).decode().rstrip("=")
k = ec.generate_private_key(ec.SECP256R1())
print("VAPID_PRIVATE_KEY =", b(k.private_numbers().private_value.to_bytes(32, "big")))
print("Public key for config.js =", b(k.public_key().public_bytes(s.Encoding.X962, s.PublicFormat.UncompressedPoint)))
