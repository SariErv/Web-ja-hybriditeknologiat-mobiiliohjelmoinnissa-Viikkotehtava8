import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, Button, Pressable } from 'react-native';
import { firestore, collection, addDoc, serverTimestamp, ITEMS, orderBy, query, onSnapshot, doc, deleteDoc } from './firebase/Config';
import { useEffect, useState } from 'react';

type itemRow = {
  id: string;
  text: string;
  createdAt: Date
}

export default function App() {
  const [newItem, setNewItem] = useState<string>('')
  const [items, setItems] = useState<itemRow[]>([])


  useEffect(() => {
    const colRef = collection(firestore, ITEMS)
    const itemq = query(colRef, orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(itemq, (snap) => {
      const rows: itemRow[] = snap.docs.map(d => {
        const data = d.data() as any
        const text = data.text ?? 'Not specified'
        const created = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt ?? null
        const time = new Date(created).toLocaleString('FI-fi')
        return {
          id: d.id,
          text: '- ' + text,
          createdAt: created
        }
      })
      setItems(rows)

    }, (err) => {
      console.error("OnSnapshot error", err)
    })

    return () => { unsubscribe() }
  }, [])


  const handleSend = async (): Promise<void> => {
    if (!newItem.trim()) return

    try {
      const colRef = collection(firestore, ITEMS)
      await addDoc(colRef, {
        text: newItem,
        createdAt: serverTimestamp()
      })
      setNewItem('')

    } catch (err) {
      console.error("Failed to save Items to Firebase", err)
    }
  }

  const handleDelete = async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(firestore, ITEMS, id))

    } catch (err) {
      console.error("Failed to delete item", err)
    }
  }

  return (
    <View style={styles.container}>
      <TextInput style={styles.input}
        placeholder='Add a new item'
        value={newItem}
        onChangeText={setNewItem}
      />
      <Pressable style={styles.button} onPress={handleSend}>
        <Text style={styles.buttonText}>Send</Text>
      </Pressable>

      <Text style={styles.title}>Shopping list:</Text>

      <View style={styles.list}>
        {items.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.rowText}>{item.text}</Text>

            <Pressable onPress={() => handleDelete(item.id)}>
              <Text style={styles.delete}>✕</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 65
  },
  input: {
    fontSize: 18,
    borderBottomWidth: 0.5,
    borderBottomColor: "#8285885d",
    marginBottom: 12,
    width: "50%",
    textAlign: "center",

  },
  button: {
    backgroundColor: "#0554a3ad",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginTop: 6,
    alignItems: "center",
  },
  buttonText: {
    fontWeight: "bold",
    color: "white",
    fontSize: 16
  },
  title: {
    backgroundColor: '#fff',
    alignItems: 'flex-start',
    paddingTop: 20,
    fontWeight: "bold",
    fontSize: 18
  },
  list: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'flex-start',
    paddingTop: 20
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  rowText: {
    flex: 1,
    paddingLeft: 20,
    fontSize: 16
  },
  delete: {
    color: "red",
    fontSize: 25,
    fontWeight: "bold",
    paddingRight: 20
  }
});
