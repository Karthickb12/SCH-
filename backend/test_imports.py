try:
    from firebase_admin import firestore
    print("✅ Successfully imported firestore from firebase_admin")
    
    try:
        au = firestore.ArrayUnion
        print("✅ firestore.ArrayUnion is available")
    except AttributeError:
        print("❌ firestore.ArrayUnion NOT found")
        print("Available in firestore:", dir(firestore))

except ImportError as e:
    print(f"❌ Failed to import firestore: {e}")
