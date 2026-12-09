import { StyleSheet, Text, View } from 'react-native';

export default function NotesScreen() {
    return (
        <View style={styles.container}>
            <Text>My notes</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
});